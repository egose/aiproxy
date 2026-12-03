---
sidebar_position: 5
---

# Config Examples

This page collects complete configuration examples for common `aiproxy` setups.

Use these as starting points, then adapt provider names, model names, auth settings, and secret sources for your environment.

## Local Development With One Provider

This is the smallest useful config. It exposes one OpenAI-backed model and skips inbound auth.

```hcl
listener "http" "public" {
  address = ":8080"
}

auth "main" {
  mode = "none"
}

logging {
  level      = "info"
  access_log = true
}

provider "openai" "openai" {
  display_name = "OpenAI"
  api_key      = env("OPENAI_API_KEY")

  model "gpt-4o-mini" {
    display_name = "GPT-4o mini"
    capabilities = ["chat", "responses"]
  }
}
```

Use this when:

- you are testing locally
- the proxy sits behind another trusted boundary
- you want the shortest path to a working setup

## OpenAI Plus OpenAI-Compatible Fallback

This setup exposes a stable alias while routing across a hosted model and a self-hosted OpenAI-compatible backend.

```hcl
listener "http" "public" {
  address = ":8080"
}

auth "main" {
  mode = "bearer_static"

  client "internal-app" {
    token          = env("AIPROXY_CLIENT_TOKEN")
    allowed_models = ["alias/chat_default", "openai/gpt-4.1"]
  }
}

provider "openai" "openai" {
  display_name = "OpenAI"
  api_key      = env("OPENAI_API_KEY")

  model "gpt-4.1" {
    display_name = "GPT-4.1"
    capabilities = ["chat", "responses"]
  }
}

provider "openai-compatible" "localai" {
  display_name = "LocalAI"
  base_url     = "https://llm.internal/v1"

  api_key_ref {
    key = "localai"
  }

  model "qwen3-32b" {
    display_name = "Qwen 3 32B"
    capabilities = ["chat", "responses"]
  }
}

alias "chat_default" {
  algorithm = "round_robin"

  target {
    provider = "openai"
    model    = "gpt-4.1"
  }

  target {
    provider = "localai"
    model    = "qwen3-32b"
  }
}
```

Use this when:

- clients should call one stable virtual model
- you want simple balancing across two backends
- you want alias retry behavior on transport failures, timeouts, and configured retryable upstream statuses

## OpenCode Zen And Go

This setup exposes Zen and Go models side by side with explicit per-model
protocols. Base URLs are omitted so each type uses its service default; an
optional `base_url` would only override transport, never service selection.

```hcl
listener "http" "public" {
  address = ":8080"
}

auth "main" {
  mode = "none"
}

provider "opencode-zen" "zen" {
  api_key = env("OPENCODE_ZEN_API_KEY")

  model "glm-5.3" {
    protocol     = "chat"
    capabilities = ["chat"]
  }

  model "claude-sonnet-5" {
    protocol = "messages"
  }
}

provider "opencode-go" "go" {
  api_key = env("OPENCODE_GO_API_KEY")

  model "minimax-m3" {
    protocol = "messages"
  }

  model "glm-5.3" {
    protocol = "chat"
  }
}

alias "chat_fallback" {
  algorithm = "round_robin"

  target {
    provider = "zen"
    model    = "glm-5.3"
  }

  target {
    provider = "go"
    model    = "glm-5.3"
  }
}
```

Public model names are `zen/glm-5.3` and `go/minimax-m3`. `chat` and
`responses` protocols are native pass-through for one public operation each,
`messages` is native Anthropic passthrough for `POST /v1/messages` (plus
conservative translation for `chat` and `responses`), and `gemini` (Zen only)
serves `chat` and `responses` through the conservative
translation subsets. Direct requests never cross services; only the explicit
`chat_fallback` alias above may retry across them. Both services send
`x-opencode-session` on every upstream request. Complete validated versions of
these blocks live in `examples/opencode-zen.hcl` and
`examples/opencode-go.hcl`.

Use this when:

- you serve OpenCode models through the proxy with static, reviewable routing
- the same model name needs different protocols per service
- you want explicit alias failover without implicit cross-service rerouting

## GitHub Copilot Chat

**Hermetically verified; live GitHub compatibility unverified.** Model names below
are illustrative, not confirmed GitHub availability. Use the
[mock-only verification workflow](operations.md#mock-only-copilot-verification)
to test locally without an OAuth application/account; the production login below
contacts GitHub and requires your own explicit client ID.

This setup exposes a default chat model backed by a device-flow login.
Provision first (your own public OAuth client ID, no secret), then serve; the
config validates only after the sidecar exists.

```sh
aiproxy login github-copilot --client-id YOUR_GITHUB_OAUTH_CLIENT_ID --credential copilot-main
```

```hcl
listener "http" "public" {
  address = ":8080"
}

auth "main" {
  mode = "none"
}

provider "github-copilot" "copilot" {
  credential_ref {
    name = "copilot-main"
  }

  model "gpt-5.4-nano" {
    display_name = "Copilot Nano"
  }
}

alias "copilot_chat" {
  algorithm = "round_robin"

  target {
    provider = "copilot"
    model    = "gpt-5.4-nano"
  }
}
```

Public model names `copilot/gpt-5.4-nano` and `alias/copilot_chat` serve
`POST /v1/chat/completions` (JSON and SSE). Restart or `SIGHUP` after `login`;
re-run `login` + reload on upstream `401`/`403`, revocation, or expiry.

### Opt in to native Responses

To opt in to `POST /v1/responses` (JSON and SSE, mock-verified), use
`aiproxy models -p copilot --upstream` to check for an advertised `/responses`
path, then add this inside the provider with the appropriate upstream ID:

```hcl
model "responses-model" {
  upstream_name = "YOUR_RESPONSES_MODEL_ID"
  capabilities = ["responses"]
}
```

Call `/v1/responses` with `{"model":"copilot/responses-model","input":"Hello"}`.
If the upstream model advertises both paths, `["chat", "responses"]` enables
both operations locally. The listing is advisory; it does not establish
access. `GET /v1/models` reports the proxy's configured capabilities.

### Opt in to native Messages

If the upstream model advertises `/v1/messages`, add its ID and capability
inside the provider:

```hcl
model "messages-model" {
  upstream_name = "YOUR_MESSAGES_MODEL_ID"
  capabilities = ["messages"]
}
```

Send a native Anthropic-shaped `POST /v1/messages` request. Use text blocks for
`system`, and set `stream` to `true` to request SSE:

```json
{
  "model": "copilot/messages-model",
  "max_tokens": 64,
  "system": [{ "type": "text", "text": "Give a concise answer." }],
  "messages": [{ "role": "user", "content": "Hello" }],
  "stream": true
}
```

The proxy forwards the native payload with the configured model ID; it does
not normalize the `system` field or translate the request into chat or Responses.
See `examples/github-copilot.hcl` for a complete config.

Use this when:

- you want one proxy catalog to serve Copilot Chat Completions, Responses, or Anthropic-shaped Messages
- operators can run an explicit headless-friendly login per credential name

## ZenMux Gateway

This setup exposes ZenMux models through OpenAI pass-through. `base_url` is
omitted so the type uses its `https://zenmux.ai/api/v1` default.

```hcl
provider "zenmux" "zenmux" {
  api_key = env("ZENMUX_API_KEY")

  model "qwen3-max" {
    upstream_name = "qwen/qwen3-max"
  }
}
```

Public model names look like `zenmux/qwen3-max`. Chat, responses,
embeddings, images, and audio are served; inventory and usage stay
proxy-owned. The complete validated version lives in `examples/zenmux.hcl`.

Use this when:

- you serve ZenMux models through the proxy with static, reviewable routing
- you want OpenAI pass-through without per-model protocols

## OpenRouter Gateway

This setup exposes OpenRouter models through OpenAI pass-through. `base_url`
is omitted so the type uses its `https://openrouter.ai/api/v1` default.

```hcl
provider "openrouter" "openrouter" {
  api_key = env("OPENROUTER_API_KEY")

  model "gpt-4o-mini" {
    upstream_name = "openai/gpt-4o-mini"
  }
}
```

Public model names look like `openrouter/gpt-4o-mini`. Chat, responses,
embeddings, images, and audio are served; inventory and usage stay
proxy-owned. Every upstream request additionally sends OpenRouter attribution
headers (`HTTP-Referer` and `X-Title`). The complete validated version lives
in `examples/openrouter.hcl`.

Use this when:

- you serve OpenRouter models through the proxy with static, reviewable routing
- you want OpenAI pass-through without per-model protocols

## Multi-Provider Chat Pool With Tenant-Aware Auth

This example mixes translated and pass-through providers and adds tenant metadata plus a local rate limit.

```hcl
listener "http" "public" {
  address = ":8080"

  timeouts {
    read_header = "10s"
    idle        = "60s"
    write       = "0s"
  }
}

auth "main" {
  mode = "bearer_static"

  rate_limit {
    requests_per_minute = 240
    burst               = 240
  }

  client "team-a-app" {
    token          = env("TEAM_A_TOKEN")
    tenant         = "team-a"
    allowed_models = ["alias/chat_default", "alias/chat_fallback"]
  }

  client "team-b-app" {
    token          = env("TEAM_B_TOKEN")
    tenant         = "team-b"
    allowed_models = ["alias/chat_default"]
  }
}

provider "openai" "openai" {
  display_name = "OpenAI"
  api_key      = env("OPENAI_API_KEY")

  model "gpt-4.1" {
    display_name = "GPT-4.1"
    capabilities = ["chat", "responses"]
  }
}

provider "anthropic" "anthropic" {
  display_name = "Anthropic"

  api_key_ref {
    key = "anthropic"
  }

  model "claude-sonnet" {
    display_name  = "Claude Sonnet"
    upstream_name = "claude-sonnet-4-20250514"
    capabilities  = ["chat", "responses"]
  }
}

provider "gemini" "gemini" {
  display_name = "Gemini"
  api_key      = env("GEMINI_API_KEY")

  model "gemini-2.5-pro" {
    display_name = "Gemini 2.5 Pro"
    capabilities = ["chat", "responses"]
  }
}

alias "chat_default" {
  algorithm = "round_robin"

  target {
    provider = "openai"
    model    = "gpt-4.1"
  }

  target {
    provider = "anthropic"
    model    = "claude-sonnet"
  }

  target {
    provider = "gemini"
    model    = "gemini-2.5-pro"
  }
}

alias "chat_fallback" {
  algorithm = "least_connections"

  target {
    provider = "openai"
    model    = "gpt-4.1"
  }

  target {
    provider = "gemini"
    model    = "gemini-2.5-pro"
  }
}
```

Use this when:

- different teams or clients need separate identities
- you want a stable chat pool spanning multiple providers
- you want usage summaries scoped by tenant where present

## Shared Provider Health Across Instances

Add `provider_health` when you want transient provider health state shared across instances through Redis.

```hcl
provider_health {
  redis_url  = "redis://127.0.0.1:6379"
  key_prefix = "aiproxy:prod"
  cooldown   = "45s"
}
```

Use this when:

- you run more than one proxy instance
- you want transient provider failure state shared between them

Without this block, provider health is tracked in-process only.

## Key File Example

When you use `api_key_ref`, the key file is a JSON object mapping key names to secret strings:

```json
{
  "openai": "sk-...",
  "anthropic": "sk-ant-...",
  "localai": "secret"
}
```

Point a provider at one of these entries with:

```hcl
api_key_ref {
  path = "/etc/aiproxy/keys.json"
  key  = "openai"
}
```

## Repeated Credentials With `extends`

Use `extends` to define one provider's endpoint and models, then add more credentials as independent providers:

```hcl
provider "openai-compatible" "nvidia-1" {
  display_name = "Nvidia - j.dev"
  base_url     = "https://integrate.api.nvidia.com/v1"

  api_key_ref {
    key = "nvidia-1"
  }

  model "z-ai/glm-5.2" {
    display_name = "GLM 5.2"
    capabilities = ["chat", "responses"]
  }
}

provider "openai-compatible" "nvidia-2" {
  extends      = "nvidia-1"
  display_name = "Nvidia - corean"

  api_key_ref {
    key = "nvidia-2"
  }
}

alias "nvidia_chat" {
  algorithm = "round_robin"

  target {
    provider = "nvidia-1"
    model    = "z-ai/glm-5.2"
  }

  target {
    provider = "nvidia-2"
    model    = "z-ai/glm-5.2"
  }
}
```

The derived provider must use the same type label as the base and must declare its own `api_key` or `api_key_ref`. It cannot override `base_url`, timeout, enabled state, or models. Aliases still list each derived provider target explicitly.

## Provider TLS ClientHello Profiles

This complete illustrative config selects the frozen bundled Chrome 133 profile.
The derivative inherits its endpoint, models and TLS settings without local TLS
declarations. Omitting the selector on the base would preserve native Go TLS.
See [configuration](configuration.md#upstream-tls-clienthello) for the exact allowlist
and [proxy/reload limits](operations.md#provider-tls-transport-limits).

```hcl
listener "http" "public" {
  address = "127.0.0.1:8080"
}

auth "main" {
  mode = "none"
}

provider "openai-compatible" "profiled" {
  base_url         = "https://api.example.test/v1"
  api_key          = env("UPSTREAM_API_KEY")
  tls_client_hello = "chrome-133"

  model "example-model" {}
}

provider "openai-compatible" "profiled-backup" {
  extends = "profiled"
  api_key = env("BACKUP_UPSTREAM_API_KEY")
}
```

The repository's complete
[`examples/tls-client-hello.hcl`](https://github.com/egose/aiproxy/blob/main/examples/tls-client-hello.hcl)
also demonstrates the **measured Bun 1.4.4 fetch** custom recipe, static inheritance
and explicit alias targets. That file resolves `tls/bun-1.4.4-fetch.json` from its
own `examples/` directory. When relocating a config, first
[copy the recipe into its config directory](operations.md#using-a-recipe-with-static-configuration);
do not assume a repository-relative reference still works. Metadata is not loaded
as recipe JSON. The measured fixture covers Linux x64 fresh h1-only ClientHellos,
not other Bun versions/APIs, full HTTP-stack fidelity or provider/WAF acceptance.

## Tips

- keep provider names stable because they appear in public model strings
- use aliases when clients should not depend on a single concrete upstream model
- use `capabilities` to narrow the public contract to the operations you actually want to expose
- keep secrets in environment variables or a key file instead of inline literals
