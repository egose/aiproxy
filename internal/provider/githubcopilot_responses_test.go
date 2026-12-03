package provider

import (
	"context"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/egose/aiproxy/internal/config"
)

func TestGitHubCopilotResponsesAndMessagesDefaultOrigin(t *testing.T) {
	for _, tc := range []struct {
		operation            Operation
		path, suffix, fields string
	}{
		{OpResponses, "/v1/responses", "/responses", `"input":"hi"`},
		{OpMessages, "/v1/messages", "/v1/messages", `"max_tokens":64,"messages":[{"role":"user","content":"hi"}]`},
	} {
		t.Run(tc.operation.String(), func(t *testing.T) {
			calls := 0
			inbound := httptest.NewRequest(http.MethodPost, tc.path, nil)
			inbound.Header.Set("User-Agent", "caller/1")
			_, err := New().Do(t.Context(), Request{
				Operation:        tc.operation,
				ProviderType:     config.ProviderTypeGitHubCopilot,
				CopilotToken:     "stored-fixture",
				UpstreamModel:    "m",
				Body:             []byte(`{"model":"copilot/m",` + tc.fields + `}`),
				Inbound:          inbound,
				UserAgent:        "configured/1",
				ForwardUserAgent: true,
				Client: &http.Client{Transport: roundTripperFunc(func(r *http.Request) (*http.Response, error) {
					calls++
					if r.Method != http.MethodPost || r.URL.String() != "https://api.githubcopilot.com"+tc.suffix {
						t.Errorf("upstream request = %s %s", r.Method, r.URL)
					}
					if got := r.Header.Get("User-Agent"); got != "configured/1" {
						t.Errorf("explicit user agent should override forwarding, got %q", got)
					}
					return &http.Response{
						StatusCode: http.StatusOK,
						Header:     http.Header{"Content-Type": {"application/json"}},
						Body:       io.NopCloser(strings.NewReader(`{}`)),
						Request:    r,
					}, nil
				})},
			})
			if err != nil || calls != 1 {
				t.Fatalf("dispatch: calls=%d, err=%v", calls, err)
			}
		})
	}
}

func TestGitHubCopilotResponsesNativeWireAndUsage(t *testing.T) {
	const usage = `"usage":{"input_tokens":10,"output_tokens":5,"total_tokens":15,"input_tokens_details":{"cached_tokens":2}}`
	const reply = `{"id":"resp_fixture","object":"response","output":[{"type":"function_call","call_id":"call_2","name":"lookup","arguments":"{}"}],` + usage + `}`
	const stream = "event: response.created\r\ndata: {\"type\":\"response.created\",\"response\":{\"id\":\"resp_fixture\"}}\r\n\r\n" +
		"event: response.function_call_arguments.delta\ndata: {\"type\":\"response.function_call_arguments.delta\",\"delta\":\"{}\"}\n\n" +
		"event: response.completed\ndata: {\"type\":\"response.completed\",\"response\":" + reply + "}\n\n"
	const failure = "event: response.failed\ndata: {\"type\":\"response.failed\",\"response\":{\"status\":\"failed\",\"error\":{\"message\":\"fixture failure\"}}}\n\n"
	const tools = `"tools":[{"type":"function","name":"lookup","parameters":{"type":"object","properties":{"decoy":{"type":"input_image"}}}}]`
	const image = `{"type":"input_image","image_url":"data:image/png;base64,AA=="}`
	const call = `{"type":"function_call","call_id":"call_1","name":"lookup","arguments":"{}"}`
	for _, tc := range []struct {
		name, fields, mediaType, reply, vision string
		usage                                  Usage
	}{
		{"json-with-tools-and-decoys", `"input":[` + call + `,{"type":"function_call_output","call_id":"call_1","output":"input_image"}],` + tools + `,"metadata":{"type":"input_image"}`,
			"application/json", reply, "", Usage{PromptTokens: 10, CompletionTokens: 5, TotalTokens: 15, CachedTokens: 2}},
		{"sse-with-message-image", `"stream":true,"input":[{"role":"user","content":[{"type":"input_text","text":"inspect this"},` + image + `]}],` + tools,
			"text/event-stream", stream, "true", Usage{PromptTokens: 10, CompletionTokens: 5, TotalTokens: 15, CachedTokens: 2}},
		{"sse-failure-and-tool-result-image", `"stream":true,"input":[` + call + `,{"type":"function_call_output","call_id":"call_1","output":[` + image + `]}]`,
			"text/event-stream", failure, "true", Usage{}},
		{"other-image-shapes-are-ignored", `"input":[{"type":"input_image"},{"role":"user","content":[{"type":"image_url"},{"input_image":"decoy"}]}],"messages":[{"content":[` + image + `]}]`,
			"application/json", `{}`, "", Usage{}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			wantBody := `{"model":"responses-fixture",` + tc.fields + `}`
			upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				if r.Method != http.MethodPost || r.URL.Path != "/prefix/v1/responses" {
					t.Errorf("upstream request = %s %s", r.Method, r.URL.Path)
				}
				body, err := io.ReadAll(r.Body)
				if err != nil || string(body) != wantBody {
					t.Errorf("upstream body = %s, want %s; err=%v", body, wantBody, err)
				}
				for name, want := range map[string]string{
					"Authorization": "Bearer stored-fixture", "Content-Type": "application/json",
					"Accept": tc.mediaType, "X-GitHub-Api-Version": "2026-08-01", "Openai-Intent": "conversation",
					"User-Agent": "aiproxy/test",
				} {
					if got := r.Header.Values(name); !slices.Equal(got, []string{want}) {
						t.Errorf("%s = %q, want one %q", name, got, want)
					}
				}
				if got := r.Header.Get("Copilot-Vision-Request"); got != tc.vision {
					t.Errorf("vision = %q, want %q", got, tc.vision)
				}
				if got := r.Header.Values("X-Initiator"); len(got) != 0 {
					t.Errorf("unexpected initiator: %q", got)
				}
				w.Header().Set("Content-Type", tc.mediaType)
				w.Header().Set("X-Fixture-Response", "native")
				if tc.mediaType == "text/event-stream" {
					mid := len(tc.reply) / 2
					_, _ = io.WriteString(w, tc.reply[:mid])
					w.(http.Flusher).Flush()
					_, _ = io.WriteString(w, tc.reply[mid:])
					return
				}
				_, _ = io.WriteString(w, tc.reply)
			}))
			defer upstream.Close()
			res, err := New().Do(t.Context(), Request{
				Operation: OpResponses, ProviderType: config.ProviderTypeGitHubCopilot,
				BaseURL: upstream.URL + "/prefix/v1/", Client: upstream.Client(),
				CopilotToken: "stored-fixture", APIKey: "unused-api-key", Version: "test",
				UpstreamModel: "responses-fixture", Body: []byte(`{"model":"copilot/m",` + tc.fields + `}`),
			})
			if err != nil {
				t.Fatal(err)
			}
			if res.StatusCode != http.StatusOK || res.Streaming != (tc.mediaType == "text/event-stream") ||
				res.Header.Get("Content-Type") != tc.mediaType || res.Header.Get("X-Fixture-Response") != "native" {
				t.Fatalf("unexpected response metadata: status=%d streaming=%v headers=%v", res.StatusCode, res.Streaming, res.Header)
			}
			body, gotUsage := res.Body, res.Usage
			if res.Streaming {
				defer res.StreamBody.Close()
				body, err = io.ReadAll(res.StreamBody)
				if err != nil {
					t.Fatal(err)
				}
				gotUsage = res.Stream.Snapshot().Usage
			}
			if string(body) != tc.reply || gotUsage != tc.usage {
				t.Fatalf("native body = %q, usage = %+v; want %q, %+v", body, gotUsage, tc.reply, tc.usage)
			}
		})
	}
}

func TestGitHubCopilotResponsesAndMessagesCancellation(t *testing.T) {
	for _, tc := range []struct {
		operation     Operation
		fields, event string
	}{
		{OpResponses, `"input":"hi"`, "event: response.created\ndata: {\"type\":\"response.created\"}\n\n"},
		{OpMessages, `"max_tokens":64,"messages":[{"role":"user","content":"hi"}]`, "event: message_start\ndata: {\"type\":\"message_start\",\"message\":{\"id\":\"msg_fixture\"}}\n\n"},
	} {
		t.Run(tc.operation.String(), func(t *testing.T) {
			upstreamCanceled := make(chan struct{})
			upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				_, _ = io.Copy(io.Discard, r.Body)
				w.Header().Set("Content-Type", "text/event-stream")
				_, _ = io.WriteString(w, tc.event)
				w.(http.Flusher).Flush()
				<-r.Context().Done()
				close(upstreamCanceled)
			}))
			defer upstream.Close()
			ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
			defer cancel()
			res, err := New().Do(ctx, Request{
				Operation: tc.operation, ProviderType: config.ProviderTypeGitHubCopilot,
				BaseURL: upstream.URL, Client: upstream.Client(), CopilotToken: "stored-fixture",
				UpstreamModel: "m", Body: []byte(`{"model":"copilot/m","stream":true,` + tc.fields + `}`),
			})
			if err != nil || !res.Streaming {
				t.Fatalf("could not open Copilot stream: %v", err)
			}
			defer res.StreamBody.Close()
			cancel()
			if _, err := io.ReadAll(res.StreamBody); !errors.Is(err, context.Canceled) {
				t.Fatalf("canceled stream: %v", err)
			}
			select {
			case <-upstreamCanceled:
			case <-time.After(5 * time.Second):
				t.Fatal("upstream did not observe request cancellation")
			}
		})
	}
}
