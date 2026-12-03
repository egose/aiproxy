package httpapi

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
)

func TestCopilotNativeOperationsAndModelCards(t *testing.T) {
	const reasoningInput = `"input":[{"type":"message","role":"user","content":"failover"},` + passthroughReasoningPart + `]`
	const messagesInput = `"system":[{"type":"text","text":"messages-failover"}],` + passthroughNativeFields
	upstream, calls := newPassthroughWireMock(t, func(w http.ResponseWriter, call passthroughWireCall) {
		w.Header().Set("Content-Type", "application/json")
		if call.path == "/copilot/responses" && strings.Contains(call.body, `"failover"`) {
			if strings.Contains(call.body, `"encrypted_content"`) {
				w.WriteHeader(http.StatusBadRequest)
				_, _ = io.WriteString(w, scopedReasoningMismatch)
				return
			}
			w.WriteHeader(http.StatusBadGateway)
			_, _ = io.WriteString(w, `{"error":{"message":"fixture unavailable"}}`)
			return
		}
		if call.path == "/copilot/v1/messages" && strings.Contains(call.body, `"messages-failover"`) {
			w.WriteHeader(http.StatusBadGateway)
			_, _ = io.WriteString(w, `{"type":"error","error":{"type":"api_error","message":"fixture unavailable"}}`)
			return
		}
		_, _ = io.WriteString(w, `{}`)
	})
	rt := loadPassthroughRuntime(t, passthroughAnon, passthroughCopilotProvider(t, upstream.URL+"/copilot/", `
  model "default" {}
  model "empty" { capabilities = [] }
  model "chat" { capabilities = ["chat"] }
  model "responses" {
    upstream_name = "responses-fixture"
    capabilities = ["responses"]
  }
  model "messages" {
    upstream_name = "messages-fixture"
    capabilities = ["messages"]
  }
  model "multi" {
    upstream_name = "multi-fixture"
    capabilities = ["chat", "responses", "messages"]
  }
`), passthroughProvider("openai", "backup", upstream.URL+"/backup/", `model "m" { capabilities = ["responses"] }`),
		passthroughProvider("anthropic", "messages-backup", upstream.URL+"/messages-backup/", `model "m" { capabilities = ["messages"] }`), `
alias "responses" {
  algorithm = "round_robin"
  target {
    provider = "copilot"
    model = "responses"
  }
  target {
    provider = "backup"
    model = "m"
  }
  encrypted_reasoning { on_caller_mismatch = "strip_and_retry" }
}
alias "messages" {
  algorithm = "round_robin"
  target {
    provider = "copilot"
    model = "messages"
  }
  target {
    provider = "messages-backup"
    model = "m"
  }
  encrypted_reasoning { passthrough = false }
}
alias "chat" {
  algorithm = "round_robin"
  target {
    provider = "copilot"
    model = "default"
  }
  target {
    provider = "copilot"
    model = "multi"
  }
}
`)
	h := NewHandler(passthroughDeps(rt, upstream))
	for _, tc := range []struct {
		model, path, fields, upstreamPath, upstreamModel string
	}{
		{"copilot/default", passthroughResponsesPath, `"input":"hi"`, "", ""},
		{"copilot/empty", passthroughResponsesPath, `"input":"hi"`, "", ""},
		{"copilot/chat", passthroughResponsesPath, `"input":"hi"`, "", ""},
		{"copilot/responses", passthroughChatPath, `"messages":[]`, "", ""},
		{"alias/chat", passthroughResponsesPath, `"input":"hi"`, "", ""},
		{"alias/responses", passthroughChatPath, `"messages":[]`, "", ""},
		{"copilot/default", passthroughMessagesPath, passthroughNativeFields, "", ""},
		{"copilot/empty", passthroughMessagesPath, passthroughNativeFields, "", ""},
		{"copilot/chat", passthroughMessagesPath, passthroughNativeFields, "", ""},
		{"copilot/responses", passthroughMessagesPath, passthroughNativeFields, "", ""},
		{"copilot/messages", passthroughChatPath, `"messages":[]`, "", ""},
		{"copilot/messages", passthroughResponsesPath, `"input":"hi"`, "", ""},
		{"alias/chat", passthroughMessagesPath, passthroughNativeFields, "", ""},
		{"alias/messages", passthroughChatPath, `"messages":[]`, "", ""},
		{"copilot/default", passthroughChatPath, `"messages":[]`, "/copilot/chat/completions", "default"},
		{"copilot/empty", passthroughChatPath, `"messages":[]`, "/copilot/chat/completions", "empty"},
		{"copilot/chat", passthroughChatPath, `"messages":[]`, "/copilot/chat/completions", "chat"},
		{"copilot/responses", passthroughResponsesPath, `"input":"hi"`, "/copilot/responses", "responses-fixture"},
		{"copilot/messages", passthroughMessagesPath, passthroughNativeFields, "/copilot/v1/messages", "messages-fixture"},
		{"copilot/multi", passthroughResponsesPath, `"input":"hi"`, "/copilot/responses", "multi-fixture"},
		{"copilot/multi", passthroughChatPath, `"messages":[]`, "/copilot/chat/completions", "multi-fixture"},
		{"copilot/multi", passthroughMessagesPath, passthroughNativeFields, "/copilot/v1/messages", "multi-fixture"},
	} {
		t.Run(tc.model+tc.path, func(t *testing.T) {
			before := len(calls())
			w := passthroughJSON(h, tc.path, "", fmt.Sprintf(`{"model":%q,%s}`, tc.model, tc.fields))
			attempts := calls()[before:]
			if tc.upstreamPath == "" {
				if len(attempts) != 0 || w.Code != http.StatusBadRequest || errorTypeOf(t, w.Body.Bytes()) != "unsupported_operation" {
					t.Fatalf("expected local rejection, got %d %s and %d attempts", w.Code, w.Body, len(attempts))
				}
				return
			}
			if len(attempts) != 1 || w.Code != http.StatusOK || attempts[0].path != tc.upstreamPath {
				t.Fatalf("unexpected dispatch: %d %s, calls=%+v", w.Code, w.Body, attempts)
			}
			assertPassthroughWireJSON(t, attempts[0].body, fmt.Sprintf(`{"model":%q,%s}`, tc.upstreamModel, tc.fields))
		})
	}

	before := len(calls())
	w := passthroughJSON(h, passthroughResponsesPath, "", `{"model":"alias/responses",`+reasoningInput+`}`)
	attempts := calls()[before:]
	if w.Code != http.StatusOK || len(attempts) != 3 {
		t.Fatalf("alias dispatch: %d %s, calls=%+v", w.Code, w.Body, attempts)
	}
	const strippedInput = `"input":[{"type":"message","role":"user","content":"failover"}]`
	for i, want := range []struct{ path, model, fields string }{
		{"/copilot/responses", "responses-fixture", reasoningInput},
		{"/copilot/responses", "responses-fixture", strippedInput},
		{"/backup/v1/responses", "m", strippedInput},
	} {
		if attempts[i].path != want.path || attempts[i].method != http.MethodPost {
			t.Fatalf("attempt %d changed operation: %+v", i, attempts[i])
		}
		assertPassthroughWireJSON(t, attempts[i].body, fmt.Sprintf(`{"model":%q,%s}`, want.model, want.fields))
	}

	before = len(calls())
	w = passthroughJSON(h, passthroughMessagesPath, "", `{"model":"alias/messages",`+messagesInput+`}`)
	attempts = calls()[before:]
	if w.Code != http.StatusOK || len(attempts) != 2 {
		t.Fatalf("messages alias dispatch: %d %s, calls=%+v", w.Code, w.Body, attempts)
	}
	for i, want := range []struct{ path, model string }{
		{"/copilot/v1/messages", "messages-fixture"},
		{"/messages-backup/v1/messages", "m"},
	} {
		if attempts[i].path != want.path || attempts[i].method != http.MethodPost {
			t.Fatalf("attempt %d changed operation: %+v", i, attempts[i])
		}
		assertPassthroughWireJSON(t, attempts[i].body, fmt.Sprintf(`{"model":%q,%s}`, want.model, messagesInput))
	}

	before = len(calls())
	w = passthroughRequest(h, http.MethodGet, "/v1/models", "", "", "")
	var list modelsResponse
	if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &list) != nil {
		t.Fatalf("/v1/models: %d %s", w.Code, w.Body)
	}
	wantCaps := map[string][]string{
		"copilot/default": {"chat"}, "copilot/empty": {"chat"}, "copilot/chat": {"chat"},
		"copilot/responses": {"responses"}, "copilot/messages": {"messages"}, "copilot/multi": {"chat", "responses", "messages"},
		"backup/m": {"responses"}, "messages-backup/m": {"messages"}, "alias/responses": {"responses"}, "alias/messages": {"messages"}, "alias/chat": {"chat"},
	}
	for _, card := range list.Data {
		if want, ok := wantCaps[card.ID]; !ok || !slices.Equal(card.Capabilities, want) {
			t.Errorf("card %s capabilities=%v, want %v", card.ID, card.Capabilities, want)
		}
		delete(wantCaps, card.ID)
	}
	if len(wantCaps) != 0 || len(calls()) != before {
		t.Fatalf("missing model cards or unexpected upstream calls: %v", wantCaps)
	}
}

func TestCopilotMessagesStreamHTTPAccounting(t *testing.T) {
	const mediaType = "text/event-stream; charset=utf-8"
	const stream = "event: message_start\ndata: {\"type\":\"message_start\",\"message\":{\"id\":\"msg-fixture\",\"usage\":{\"input_tokens\":10,\"cache_creation_input_tokens\":2,\"cache_read_input_tokens\":3}}}\n\n" +
		"event: content_block_delta\ndata: {\"type\":\"content_block_delta\",\"delta\":{\"type\":\"text_delta\",\"text\":\"fixture-answer\"}}\n\n" +
		"event: message_delta\ndata: {\"type\":\"message_delta\",\"delta\":{\"stop_reason\":\"end_turn\"},\"usage\":{\"input_tokens\":10,\"output_tokens\":5}}\n\n" +
		"event: message_stop\ndata: {\"type\":\"message_stop\"}\n\n"
	upstream, calls := newPassthroughWireMock(t, func(w http.ResponseWriter, _ passthroughWireCall) {
		w.Header().Set("Content-Type", mediaType)
		w.Header().Set("X-Fixture-Response", "native")
		_, _ = io.WriteString(w, stream)
	})
	rt := loadPassthroughRuntime(t, passthroughAnon, passthroughCopilotProvider(t, upstream.URL,
		`model "m" { capabilities = ["messages"] }`))
	deps := passthroughDeps(rt, upstream)
	enablePassthroughUsage(&deps)
	h := NewHandler(deps)
	w := passthroughJSON(h, passthroughMessagesPath, "", `{"model":"copilot/m","stream":true,`+passthroughNativeFields+`}`)
	if w.Code != http.StatusOK || !w.Flushed || w.Header().Get("Content-Type") != mediaType ||
		w.Header().Get("X-Fixture-Response") != "native" || w.Body.String() != stream {
		t.Fatalf("native stream = %d %v %q, flushed=%t", w.Code, w.Header(), w.Body, w.Flushed)
	}
	if got := calls(); len(got) != 1 || got[0].path != "/v1/messages" || got[0].header.Get("Accept") != "text/event-stream" {
		t.Fatalf("unexpected upstream calls: %+v", got)
	}

	w = passthroughRequest(h, http.MethodGet, "/v1/billing/usage", "", "", "")
	var usage billingUsageResponse
	if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &usage) != nil || len(usage.Data) != 1 {
		t.Fatalf("billing = %d %s", w.Code, w.Body)
	}
	row := usage.Data[0]
	if row.Model != "copilot/m" || row.Operation != "messages" ||
		row.PromptTokens != 15 || row.CompletionTokens != 5 || row.TotalTokens != 20 ||
		row.CachedTokens != 5 || row.CacheCreationTokens != 2 || row.CacheReadTokens != 3 {
		t.Fatalf("billing lost native Messages usage: %s", w.Body)
	}
}

func TestCopilotNativeEndpointsPreserveUpstreamErrors(t *testing.T) {
	const (
		responsesError  = `{"error":{"type":"vendor_auth","message":"fixture credential has no access"}}`
		messagesError   = `{"type":"error","error":{"type":"permission_error","message":"fixture credential has no access"}}`
		responsesFields = `"input":"hi"`
	)
	for _, tc := range []struct {
		capability, upstreamPath, fields string
		status                           int
		mediaType, body                  string
	}{
		{"responses", "/responses", responsesFields, http.StatusUnauthorized, "application/json", responsesError},
		{"responses", "/responses", responsesFields, http.StatusForbidden, "application/json", responsesError},
		{"responses", "/responses", responsesFields, http.StatusBadGateway, "text/plain", "fixture gateway error"},
		{"messages", "/v1/messages", passthroughNativeFields, http.StatusUnauthorized, "application/json", messagesError},
		{"messages", "/v1/messages", passthroughNativeFields, http.StatusForbidden, "application/json", messagesError},
		{"messages", "/v1/messages", passthroughNativeFields, http.StatusBadGateway, "text/plain", "fixture gateway error"},
	} {
		t.Run(tc.capability+"/"+http.StatusText(tc.status), func(t *testing.T) {
			upstream, calls := newPassthroughWireMock(t, func(w http.ResponseWriter, _ passthroughWireCall) {
				w.Header().Set("Content-Type", tc.mediaType)
				w.Header().Set("X-Mock-Upstream", "copilot")
				w.WriteHeader(tc.status)
				_, _ = io.WriteString(w, tc.body)
			})
			rt := loadPassthroughRuntime(t, passthroughAnon, passthroughCopilotProvider(t, upstream.URL,
				fmt.Sprintf(`model "m" { capabilities = [%q] }`, tc.capability)))
			h := NewHandler(passthroughDeps(rt, upstream))
			w := passthroughJSON(h, "/v1/"+tc.capability, "", `{"model":"copilot/m","stream":true,`+tc.fields+`}`)
			attempts := calls()
			if w.Code != tc.status || len(attempts) != 1 || attempts[0].path != tc.upstreamPath {
				t.Fatalf("response = %d %s; attempts=%+v", w.Code, w.Body, attempts)
			}
			if tc.mediaType == "application/json" {
				if w.Body.String() != tc.body || w.Header().Get("X-Mock-Upstream") != "copilot" {
					t.Fatalf("upstream JSON error changed: %v %s", w.Header(), w.Body)
				}
			} else if got := errorTypeOf(t, w.Body.Bytes()); got != "upstream_error" || !strings.Contains(w.Body.String(), tc.body) {
				t.Fatalf("non-JSON error did not use the shared wrapper: %s", w.Body)
			}
		})
	}
}

func TestCopilotNativeEndpointHeaderOwnershipAndPayloadRedaction(t *testing.T) {
	upstream, calls := newPassthroughWireMock(t, func(w http.ResponseWriter, _ passthroughWireCall) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = io.WriteString(w, `{}`)
	})
	rt := loadPassthroughRuntime(t, passthroughAnon, `
forward_user_agent = true
forward_headers = ["CoOkIe2", "aNtHrOpIc-BeTa", "x-InTeRaCtIoN-Id", "x-request-id", "EdItOr-VeRsIoN", "X-Fixture", "Accept-Encoding"]
upstream_headers = { "eDiToR-vErSiOn" = "fixed-editor", "X-App-Name" = "root-value" }
`, passthroughCopilotProvider(t, upstream.URL, `
  forward_headers = ["x-initiator", "Copilot-Vision-Request", "Anthropic-Version", "Copilot-Session-Token", "X-Interaction-Type", "X-App-Name",
                     "EdItOr-PlUgIn-VeRsIoN", "editor-device-id", "vscode-sessionid", "vscode-machineid", "X-Copilot-Client-Exp-Assignment-Context",
                     "oPeNaI-iNtEnT", "x-GiThUb-aPi-vErSiOn"]
  upstream_headers = { "CoPiLoT-InTeGrAtIoN-Id" = "fixed-integration" }
  model "m" {
    capabilities = ["chat", "responses", "messages"]
    upstream_headers = { "aNtHrOpIc-VeRsIoN" = "fixed-anthropic", "X-App-Name" = "model-value" }
  }
`), `
alias "copilot" {
  algorithm = "round_robin"
  providers = ["copilot"]
  model = "m"
  upstream_headers = { "rEqUeSt-HmAc" = "fixed-hmac", "x-aPp-NaMe" = "alias-value" }
}
`)
	pl, dir := payloadTestLogger(t, 4096)
	deps := passthroughDeps(rt, upstream)
	deps.PayloadLog = pl
	h := NewHandler(deps)
	absent := []string{
		"Cookie", "Cookie2", "X-Api-Key", "Anthropic-Beta", "X-Initiator", "Copilot-Vision-Request",
		"X-Interaction-Id", "X-Interaction-Type", "X-Request-Id", "Copilot-Session-Token", "Copilot-Integration-Id",
		"Editor-Version", "Editor-Plugin-Version", "Editor-Device-Id", "VSCode-SessionId", "VSCode-MachineId",
		"X-Copilot-Client-Exp-Assignment-Context", "Request-Hmac",
	}
	for _, tc := range []struct{ path, body string }{
		{passthroughResponsesPath, `{"model":"alias/copilot","input":"hi"}`},
		{passthroughMessagesPath, `{"model":"alias/copilot","max_tokens":64,"messages":[{"role":"user","content":"hi"}]}`},
		{passthroughChatPath, `{"model":"alias/copilot","messages":[]}`},
	} {
		r := httptest.NewRequest(http.MethodPost, tc.path, strings.NewReader(tc.body))
		for _, name := range absent {
			r.Header.Set(name, "caller-value")
		}
		for name, value := range map[string]string{
			"Authorization": "Bearer inbound-fixture", "Content-Type": "application/json", "Accept": "text/event-stream",
			"Openai-Intent": "caller-intent", "X-GitHub-Api-Version": "caller-version", "Anthropic-Version": "caller-version",
			"User-Agent": "permitted-client/1", "X-Fixture": "caller-kept", "X-App-Name": "caller-shadowed", "Accept-Encoding": "identity",
		} {
			r.Header.Set(name, value)
		}
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		if w.Code != http.StatusOK {
			t.Fatalf("%s: %d %s", tc.path, w.Code, w.Body)
		}
	}
	observed := calls()
	entries := readPayloadEntries(t, dir)
	if len(observed) != 3 || len(entries) != 3 {
		t.Fatalf("upstream calls=%d, payload entries=%d; want three of each", len(observed), len(entries))
	}
	for i, intent := range []string{"conversation", "messages-proxy"} {
		present := map[string]string{
			"Authorization": "Bearer " + passthroughCopilotToken, "Content-Type": "application/json", "Accept": "application/json",
			"X-GitHub-Api-Version": "2026-08-01", "Openai-Intent": intent, "User-Agent": "permitted-client/1",
			"X-Fixture": "caller-kept", "X-App-Name": "alias-value", "Accept-Encoding": "identity",
		}
		blocked := absent
		if intent == "messages-proxy" {
			present["Anthropic-Version"] = "2023-06-01"
		} else {
			blocked = append(slices.Clone(absent), "Anthropic-Version")
		}
		assertFixedHeaders(t, observed[i].header, present, blocked...)
		present["Authorization"], present["X-App-Name"] = "[REDACTED]", "[REDACTED]"
		assertFixedHeaders(t, http.Header(entries[i].UpstreamRequest.Headers), present, blocked...)
	}
	assertFixedHeaders(t, observed[2].header, map[string]string{
		"X-GitHub-Api-Version": "2026-06-01", "Openai-Intent": "conversation-edits", "X-Initiator": "user",
		"Editor-Version": "fixed-editor", "Copilot-Integration-Id": "fixed-integration", "X-Interaction-Id": "caller-value", "Anthropic-Version": "fixed-anthropic",
	})
}
