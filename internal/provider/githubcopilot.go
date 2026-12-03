package provider

import (
	"bytes"
	"context"
	"fmt"
	"net/http"
	"strings"

	"github.com/egose/aiproxy/internal/config"
	"github.com/egose/aiproxy/internal/copilotlogin"
)

func (a *adapter) doGitHubCopilot(ctx context.Context, r Request) (*Result, error) {
	var path string
	switch {
	case r.Operation == OpChatCompletions:
		path = copilotlogin.ChatCompletionsPath
	case r.Operation == OpResponses && !r.ModelPassthrough:
		path = copilotlogin.ResponsesPath
	case r.Operation == OpMessages && !r.ModelPassthrough:
		path = copilotlogin.MessagesPath
	default:
		return nil, ErrUnsupportedOperation{ProviderType: r.ProviderType, Operation: r.Operation}
	}
	if r.CopilotToken == "" {
		return nil, ErrInvalidRequest{Message: "github-copilot credential is not configured; run login first"}
	}
	body, err := requestBody(r)
	if err != nil {
		return nil, fmt.Errorf("read body: %w", err)
	}
	rewritten, err := rewriteModel(body, r.UpstreamModel, r.execution)
	if err != nil {
		return nil, executionRequestError(r, "rewrite model", err)
	}
	target := joinBaseURLAndPath(r.BaseURL, path)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, target, bytes.NewReader(rewritten))
	if err != nil {
		return nil, err
	}
	streaming := copilotlogin.IsStreamingBody(body)
	switch r.Operation {
	case OpResponses:
		copilotlogin.ApplyResponsesHeaders(req, r.CopilotToken, streaming, body)
	case OpMessages:
		copilotlogin.ApplyMessagesHeaders(req, r.CopilotToken, streaming, body)
		return executeUpstream(r, req, copilotMessagesHandlers(streaming))
	default:
		copilotlogin.ApplyHeaders(req, r.CopilotToken, r.Version, body)
	}
	return executeUpstream(r, req, openAIPassthroughHandlers(r, streaming))
}

func copilotMessagesHandlers(streaming bool) upstreamResponseHandlers {
	return upstreamResponseHandlers{
		IsStreaming: func(resp *http.Response) bool {
			return streaming || strings.HasPrefix(resp.Header.Get("Content-Type"), "text/event-stream")
		},
		OnStream: func(resp *http.Response) (*Result, error) {
			stream := NewStreamCompletion()
			return &Result{StatusCode: resp.StatusCode, Header: resp.Header, StreamBody: newAnthropicMessagesStreamUsageReadCloser(resp.Body, stream), Streaming: true, Stream: stream}, nil
		},
		OnSuccess: func(resp *http.Response, body []byte) (*Result, error) {
			return &Result{StatusCode: resp.StatusCode, Header: resp.Header, Body: body, Usage: usageFromAnthropicBody(body)}, nil
		},
	}
}

func isReservedOperationHeader(r Request, name string) bool {
	return r.ProviderType == config.ProviderTypeGitHubCopilot && (r.Operation == OpResponses || r.Operation == OpMessages) &&
		config.IsReservedCopilotResponsesOrMessagesHeader(name)
}
