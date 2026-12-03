package copilotlogin

import (
	"bytes"
	"encoding/json"
	"net/http"
	"strings"
)

const (
	DefaultBaseURL      = "https://api.githubcopilot.com"
	ChatCompletionsPath = "/chat/completions"
	ResponsesPath       = "/responses"
	MessagesPath        = "/v1/messages"
	APIVersion          = "2026-06-01"
	OpenAIIntent        = "conversation-edits"
	InitiatorUser       = "user"
	VisionHeader        = "Copilot-Vision-Request"
	InitiatorHeader     = "x-initiator"
	IntentHeader        = "Openai-Intent"
	APIVersionHeader    = "X-GitHub-Api-Version"
	nativeAPIVersion    = "2026-08-01"
)

func UserAgent(version string) string {
	if strings.TrimSpace(version) == "" {
		version = "dev"
	}
	return "aiproxy/" + version
}

func HasImageContent(body []byte) bool {
	trimmed := bytes.TrimSpace(body)
	if len(trimmed) == 0 {
		return false
	}
	var v any
	if err := json.Unmarshal(trimmed, &v); err != nil {
		return false
	}
	return containsImagePart(v)
}

func containsImagePart(v any) bool {
	switch t := v.(type) {
	case map[string]any:
		if typ, ok := t["type"].(string); ok && (typ == "image_url" || typ == "input_image") {
			return true
		}
		if _, ok := t["image_url"]; ok {
			return true
		}
		if _, ok := t["input_image"]; ok {
			return true
		}
		for _, child := range t {
			if containsImagePart(child) {
				return true
			}
		}
		return false
	case []any:
		for _, child := range t {
			if containsImagePart(child) {
				return true
			}
		}
		return false
	default:
		return false
	}
}

func IsStreamingBody(body []byte) bool {
	var probe struct {
		Stream bool `json:"stream"`
	}
	_ = json.Unmarshal(body, &probe)
	return probe.Stream
}

func setInferenceHeaders(h http.Header, token string, streaming bool) {
	h.Set("Authorization", "Bearer "+token)
	h.Set("Content-Type", "application/json")
	if streaming {
		h.Set("Accept", "text/event-stream")
	} else {
		h.Set("Accept", "application/json")
	}
}

func BuildHeaders(token, version string, body []byte) http.Header {
	h := make(http.Header)
	setInferenceHeaders(h, token, IsStreamingBody(body))
	h.Set("User-Agent", UserAgent(version))
	h.Set(APIVersionHeader, APIVersion)
	h.Set(IntentHeader, OpenAIIntent)
	h.Set(InitiatorHeader, InitiatorUser)
	if HasImageContent(body) {
		h.Set(VisionHeader, "true")
	}
	return h
}

func ApplyHeaders(req *http.Request, token, version string, body []byte) {
	req.Header.Del(VisionHeader)
	for key, vals := range BuildHeaders(token, version, body) {
		copied := make([]string, len(vals))
		copy(copied, vals)
		req.Header[key] = copied
	}
	for _, key := range []string{"Cookie", "Cookie2", "X-Api-Key", "Anthropic-Beta", "X-Interaction-Id", "X-Interaction-Type"} {
		req.Header.Del(key)
	}
}

func ApplyResponsesHeaders(req *http.Request, token string, streaming bool, body []byte) {
	setInferenceHeaders(req.Header, token, streaming)
	req.Header.Set(APIVersionHeader, nativeAPIVersion)
	req.Header.Set(IntentHeader, "conversation")
	if responsesHasImageContent(body) {
		req.Header.Set(VisionHeader, "true")
	}
}

func ApplyMessagesHeaders(req *http.Request, token string, streaming bool, body []byte) {
	setInferenceHeaders(req.Header, token, streaming)
	req.Header.Set(APIVersionHeader, nativeAPIVersion)
	req.Header.Set(IntentHeader, "messages-proxy")
	req.Header.Set("Anthropic-Version", "2023-06-01")
	if messagesHasImageContent(body) {
		req.Header.Set(VisionHeader, "true")
	}
}

func responsesHasImageContent(body []byte) bool {
	var request struct {
		Input []struct {
			Content json.RawMessage `json:"content"`
			Output  json.RawMessage `json:"output"`
		} `json:"input"`
	}
	if json.Unmarshal(body, &request) != nil {
		return false
	}
	for _, item := range request.Input {
		if hasImagePart(item.Content, "input_image") || hasImagePart(item.Output, "input_image") {
			return true
		}
	}
	return false
}

func messagesHasImageContent(body []byte) bool {
	var request struct {
		Messages []struct {
			Content json.RawMessage `json:"content"`
		} `json:"messages"`
	}
	if json.Unmarshal(body, &request) != nil {
		return false
	}
	for _, message := range request.Messages {
		var blocks []struct {
			Type    string          `json:"type"`
			Content json.RawMessage `json:"content"`
		}
		if json.Unmarshal(message.Content, &blocks) != nil {
			continue
		}
		for _, block := range blocks {
			if block.Type == "image" || (block.Type == "tool_result" && hasImagePart(block.Content, "image")) {
				return true
			}
		}
	}
	return false
}

func hasImagePart(raw json.RawMessage, imageType string) bool {
	var parts []struct {
		Type string `json:"type"`
	}
	if len(raw) == 0 || json.Unmarshal(raw, &parts) != nil {
		return false
	}
	for _, part := range parts {
		if part.Type == imageType {
			return true
		}
	}
	return false
}

func BuildModelsHeaders(token, version string) http.Header {
	h := make(http.Header)
	h.Set("Authorization", "Bearer "+token)
	h.Set("User-Agent", UserAgent(version))
	h.Set(APIVersionHeader, APIVersion)
	h.Set("Accept", "application/json")
	return h
}

func ApplyModelsHeaders(req *http.Request, token, version string) {
	for key, vals := range BuildModelsHeaders(token, version) {
		copied := make([]string, len(vals))
		copy(copied, vals)
		req.Header[key] = copied
	}
	for _, key := range []string{"Cookie", "Cookie2", "X-Api-Key", "Anthropic-Beta", "X-Interaction-Id", "X-Interaction-Type"} {
		req.Header.Del(key)
	}
}
