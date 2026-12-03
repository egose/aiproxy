package provider

import (
	"io"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
	"testing/iotest"

	"github.com/egose/aiproxy/internal/config"
)

func TestGitHubCopilotMessagesNativeWireAndUsage(t *testing.T) {
	const (
		system      = `"system":[{"type":"text","text":"fixture system text"}],"max_tokens":2048`
		tools       = `"tools":[{"name":"lookup","input_schema":{"type":"object","properties":{"decoy":{"type":"image"}}}}]`
		image       = `{"type":"image","source":{"type":"base64","media_type":"image/png","data":"AA=="}}`
		call        = `{"role":"assistant","content":[{"type":"thinking","thinking":"opaque","signature":"signed-fixture"},{"type":"tool_use","id":"toolu_1","name":"lookup","input":{"type":"image"}}]}`
		reply       = `{"id":"msg_fixture","type":"message","role":"assistant","content":[{"type":"thinking","thinking":"opaque","signature":"signed-fixture"},{"type":"tool_use","id":"toolu_2","name":"lookup","input":{}}],"usage":{"input_tokens":10,"cache_creation_input_tokens":2,"cache_read_input_tokens":3,"output_tokens":5}}`
		streamStart = "event: message_start\r\ndata: {\"type\":\"message_start\",\"message\":{\"id\":\"msg_fixture\",\"usage\":{\"input_tokens\":10,\"cache_creation_input_tokens\":2,\"cache_read_input_tokens\":3}}}\r\n\r\n" +
			"event: content_block_delta\ndata: {\"type\":\"content_block_delta\",\"index\":0,\"delta\":{\"type\":\"thinking_delta\",\"thinking\":\"opaque\"}}\n\n" +
			"event: content_block_start\ndata: {\"type\":\"content_block_start\",\"index\":1,\"content_block\":{\"type\":\"tool_use\",\"id\":\"toolu_2\",\"name\":\"lookup\",\"input\":{}}}\n\n"
		outputOnlyDelta      = "event: message_delta\ndata: {\"type\":\"message_delta\",\"delta\":{\"stop_reason\":\"tool_use\"},\"usage\":{\"output_tokens\":5}}\n\n"
		repeatedInputDelta   = "event: message_delta\ndata: {\"type\":\"message_delta\",\"usage\":{\"input_tokens\":10,\"output_tokens\":5}}\n\n"
		zeroPlaceholderDelta = "event: message_delta\ndata: {\"type\":\"message_delta\",\"usage\":{\"input_tokens\":0,\"cache_creation_input_tokens\":0,\"cache_read_input_tokens\":0,\"output_tokens\":5}}\n\n"
		streamStop           = "event: message_stop\ndata: {\"type\":\"message_stop\"}\n\n"
		failure              = "event: error\ndata: {\"type\":\"error\",\"error\":{\"type\":\"overloaded_error\",\"message\":\"fixture failure\"}}\n\n"
	)
	usage := Usage{PromptTokens: 15, CompletionTokens: 5, TotalTokens: 20, CachedTokens: 5, CacheCreationTokens: 2, CacheReadTokens: 3}
	for _, tc := range []struct {
		name, basePath, fields, accept, reply, vision, streamError string
		usage                                                      Usage
	}{
		{
			name: "json-with-thinking-tools-and-decoys", basePath: "/prefix/",
			fields: system + `,` + tools + `,"messages":[` + call + `,{"role":"user","content":[{"type":"tool_result","tool_use_id":"toolu_1","content":"image"}]}]`,
			accept: "application/json", reply: reply, usage: usage,
		},
		{
			name: "sse-with-message-image", basePath: "/prefix/v1/",
			fields: system + `,"stream":true,"messages":[{"role":"user","content":"look"},{"role":"user","content":[{"type":"text","text":"inspect"},` + image + `]}]`,
			accept: "text/event-stream", reply: streamStart + outputOnlyDelta + streamStop, vision: "true", usage: usage,
		},
		{
			name: "sse-with-repeated-input-usage", basePath: "/prefix/v1/",
			fields: system + `,"stream":true,"messages":[{"role":"user","content":"hi"}]`,
			accept: "text/event-stream", reply: streamStart + outputOnlyDelta + repeatedInputDelta + zeroPlaceholderDelta + streamStop, usage: usage,
		},
		{
			name: "sse-error-with-tool-result-image", basePath: "/prefix/v1",
			fields: system + `,"stream":true,"messages":[` + call + `,{"role":"user","content":[{"type":"tool_result","tool_use_id":"toolu_1","content":[` + image + `]}]}]`,
			accept: "text/event-stream", reply: failure, vision: "true", streamError: "overloaded_error: fixture failure",
		},
		{
			name: "other-image-shapes-are-ignored", basePath: "/prefix/",
			fields: system + `,"metadata":{"type":"image"},"input":[{"content":[` + image + `]}],"messages":[{"role":"user","content":[{"type":"text","text":"hi","content":[` + image + `]},{"type":"input_image"},{"image_url":"decoy"}]}]`,
			accept: "application/json", reply: `{}`,
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			wantBody := `{"model":"messages-fixture",` + tc.fields + `}`
			mediaType := tc.accept + "; charset=utf-8"
			upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				if r.Method != http.MethodPost || r.URL.Path != "/prefix/v1/messages" {
					t.Errorf("upstream request = %s %s", r.Method, r.URL.Path)
				}
				body, err := io.ReadAll(r.Body)
				if err != nil || string(body) != wantBody {
					t.Errorf("upstream body = %s, want %s; err=%v", body, wantBody, err)
				}
				for name, want := range map[string]string{
					"Authorization": "Bearer stored-fixture", "Content-Type": "application/json",
					"Accept": tc.accept, "X-GitHub-Api-Version": "2026-08-01", "OpenAI-Intent": "messages-proxy",
					"Anthropic-Version": "2023-06-01", "User-Agent": "aiproxy/test",
				} {
					if got := r.Header.Values(name); !slices.Equal(got, []string{want}) {
						t.Errorf("%s = %q, want one %q", name, got, want)
					}
				}
				if got := r.Header.Get("Copilot-Vision-Request"); got != tc.vision {
					t.Errorf("vision = %q, want %q", got, tc.vision)
				}
				if got := r.Header.Get("X-Api-Key"); got != "" {
					t.Errorf("unexpected Anthropic API key: %q", got)
				}
				w.Header().Set("Content-Type", mediaType)
				w.Header().Set("X-Fixture-Response", "native")
				_, _ = io.WriteString(w, tc.reply)
			}))
			defer upstream.Close()
			res, err := New().Do(t.Context(), Request{
				Operation: OpMessages, ProviderType: config.ProviderTypeGitHubCopilot,
				BaseURL: upstream.URL + tc.basePath, Client: upstream.Client(),
				CopilotToken: "stored-fixture", APIKey: "unused-api-key", Version: "test",
				UpstreamModel: "messages-fixture", Body: []byte(`{"model":"copilot/m",` + tc.fields + `}`),
			})
			if err != nil {
				t.Fatal(err)
			}
			if res.StatusCode != http.StatusOK || res.Streaming != (tc.accept == "text/event-stream") ||
				res.Header.Get("Content-Type") != mediaType || res.Header.Get("X-Fixture-Response") != "native" {
				t.Fatalf("unexpected response metadata: status=%d streaming=%v headers=%v", res.StatusCode, res.Streaming, res.Header)
			}
			body, gotUsage := res.Body, res.Usage
			if res.Streaming {
				defer res.StreamBody.Close()
				body, err = io.ReadAll(iotest.OneByteReader(res.StreamBody))
				if err != nil {
					t.Fatal(err)
				}
				outcome := res.Stream.Snapshot()
				gotUsage = outcome.Usage
				if tc.streamError == "" && outcome.Err != nil || tc.streamError != "" && (outcome.Err == nil || !strings.Contains(outcome.Err.Error(), tc.streamError)) {
					t.Errorf("stream error = %v, want %q", outcome.Err, tc.streamError)
				}
			}
			if string(body) != tc.reply {
				t.Fatalf("native body = %q, want %q", body, tc.reply)
			}
			if gotUsage != tc.usage {
				t.Fatalf("native usage = %+v, want %+v", gotUsage, tc.usage)
			}
		})
	}
}
