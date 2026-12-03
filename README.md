# aiproxy

A Go service that proxies multiple AI providers behind a single
OpenAI-compatible HTTP API. It resolves client-supplied model strings to
configured provider-backed models or aliases, forwards requests upstream
(translating when needed for non-OpenAI providers), and returns
OpenAI-compatible responses.

## Current Supported Scope

### Supported Public API

<!-- docs-contract:public-matrix:start -->

| Surface                         | `openai`                           | `openai-compatible`                | `anthropic`                        | `gemini`                           | `opencode-zen`                               | `opencode-go`                                | `github-copilot`                   | `zenmux`                           | `openrouter`                       |
| ------------------------------- | ---------------------------------- | ---------------------------------- | ---------------------------------- | ---------------------------------- | -------------------------------------------- | -------------------------------------------- | ---------------------------------- | ---------------------------------- | ---------------------------------- |
| `GET /v1/models`                | Proxy-owned                        | Proxy-owned                        | Proxy-owned                        | Proxy-owned                        | Proxy-owned                                  | Proxy-owned                                  | Proxy-owned                        | Proxy-owned                        | Proxy-owned                        |
| `GET /v1/billing/usage`         | Proxy-owned local usage accounting | Proxy-owned local usage accounting | Proxy-owned local usage accounting | Proxy-owned local usage accounting | Proxy-owned local usage accounting           | Proxy-owned local usage accounting           | Proxy-owned local usage accounting | Proxy-owned local usage accounting | Proxy-owned local usage accounting |
| `GET /metrics`                  | Proxy-owned Prometheus metrics     | Proxy-owned Prometheus metrics     | Proxy-owned Prometheus metrics     | Proxy-owned Prometheus metrics     | Proxy-owned Prometheus metrics               | Proxy-owned Prometheus metrics               | Proxy-owned Prometheus metrics     | Proxy-owned Prometheus metrics     | Proxy-owned Prometheus metrics     |
| `POST /v1/chat/completions`     | JSON and SSE                       | JSON and SSE                       | JSON and SSE translated            | JSON and SSE translated            | JSON and SSE native or translated subset     | JSON and SSE native or translated subset     | JSON and SSE                       | JSON and SSE                       | JSON and SSE                       |
| `POST /v1/messages`             | No                                 | No                                 | JSON and SSE                       | No                                 | JSON and SSE native (messages protocol only) | JSON and SSE native (messages protocol only) | JSON and SSE (explicit opt-in)     | No                                 | No                                 |
| `POST /v1/embeddings`           | Yes                                | Yes                                | No                                 | Yes                                | No                                           | No                                           | No                                 | Yes                                | Yes                                |
| `POST /v1/responses`            | JSON and SSE                       | JSON and SSE                       | JSON and SSE translated subset     | JSON and SSE translated subset     | JSON and SSE native or translated subset     | JSON and SSE native or translated subset     | JSON and SSE (explicit opt-in)     | JSON and SSE                       | JSON and SSE                       |
| `POST /v1/images/generations`   | Yes                                | Yes                                | No                                 | No                                 | No                                           | No                                           | No                                 | Yes                                | Yes                                |
| `POST /v1/audio/transcriptions` | Yes                                | Yes                                | No                                 | No                                 | No                                           | No                                           | No                                 | Yes                                | Yes                                |
| `POST /v1/audio/speech`         | Yes                                | Yes                                | No                                 | No                                 | No                                           | No                                           | No                                 | Yes                                | Yes                                |

<!-- docs-contract:public-matrix:end -->

<!-- docs-contract:capability-matrix:start -->

| Provider type       | Default capabilities when omitted                      | Additional supported capabilities                |
| ------------------- | ------------------------------------------------------ | ------------------------------------------------ |
| `openai`            | `chat`, `responses`, `embeddings`                      | `images`, `audio_transcriptions`, `audio_speech` |
| `openai-compatible` | `chat`, `responses`, `embeddings`                      | `images`, `audio_transcriptions`, `audio_speech` |
| `anthropic`         | `chat`, `responses`, `messages`                        | None                                             |
| `gemini`            | `chat`, `responses`                                    | `embeddings`                                     |
| `opencode-zen`      | `chat`, `responses`, `messages`, or more (by protocol) | None                                             |
| `opencode-go`       | `chat`, `responses`, `messages`, or more (by protocol) | None                                             |
| `github-copilot`    | `chat`                                                 | `responses`, `messages`                          |
| `zenmux`            | `chat`, `responses`, `embeddings`                      | `images`, `audio_transcriptions`, `audio_speech` |
| `openrouter`        | `chat`, `responses`, `embeddings`                      | `images`, `audio_transcriptions`, `audio_speech` |

<!-- docs-contract:capability-matrix:end -->

Capabilities are enforced per configured model. If `capabilities` is omitted,
the provider-type defaults above are used; explicit values can narrow or, where
listed as additionally supported, opt a model into more operations. For
`opencode-zen` and `opencode-go` the omitted default comes from the model's
required `protocol`: `chat` defaults to `chat`, `responses` defaults to
`responses`, `messages` defaults to `chat`, `responses` and `messages`, and
`gemini` (Zen only) defaults to `chat` and `responses`.

### Auth Modes

- `none` – skip inbound authentication (trusted environments only)
- `bearer_static` – validate inbound `Authorization: Bearer ...` tokens against
  statically configured client credentials
- optional `rate_limit` on the `auth` block applies a local in-memory request
  rate limit; in `bearer_static` mode it is enforced per authenticated client,
  and in `none` mode it is enforced against a shared anonymous bucket
- optional `tenant` and `allowed_models` on `auth.client` let you attach client
  identity metadata and enforce a static allow-list of proxy-visible model
  names
- request accounting groups immutable credential/workspace identity before tenant,
  client, model, operation and status labels over a rolling 24-hour in-process
  window; `/metrics` retains operator usage counters without credential-ID labels
- optional `logging` config controls structured log level and request lifecycle
  access logging
- `GET /v1/billing/usage` returns a rolling, process-local estimate, not an invoice.
  DB bearers see only their immutable key/workspace usage, including earlier label
  snapshots. Rotation preserves that identity; replacement keys do not inherit it.
  HCL clients retain tenant reporting among static clients in System, or their own
  tenantless static usage. File-only anonymous reporting remains unfiltered.
  Workspace-wide views require separate explicit management/operator authority.
- optional `provider_health` config can use Redis to share transient provider
  health state across instances; without it, health remains in-process only

### Provider Types

Use `aiproxy models --provider <name> --upstream` to discover upstream models with
display names and configured-model annotations. Discovery has fixed inclusive
limits: **100 pages, 10,000 model entries, 8 MiB per response body, 32 MiB total
response bodies, and two minutes for the whole listing**. Entries include blank
IDs and duplicates; body bytes include metadata/whitespace and are measured after
Go's automatic HTTP decompression when applicable. Earlier caller deadlines and
per-request timeouts still apply. Cursor cycles, malformed continuation metadata,
oversized responses, and exhausted budgets return an incomplete-discovery error
without printing partial results. Anthropic continuation requires a nonempty page
and a matching `last_id`; Gemini empty pages with a next-page token continue within
the same budgets. Cursors are query-escaped. If a limit is reached, check the upstream
catalog or pagination implementation. See [discovery design](docs/design.md#upstream-model-discovery)
for the bounds and rationale; proxy-owned `GET /v1/models` is unaffected.

- `openai` – built-in OpenAI adapter (pass-through)
- `openai-compatible` – any OpenAI-compatible endpoint (requires `base_url`)
- `anthropic` – chat and responses translation to Anthropic Messages API
- `gemini` – chat translation to Gemini generateContent API, embeddings translation to Gemini embedContent API, and responses translation through generateContent
- `opencode-zen` – OpenCode Zen service (defaults to `https://opencode.ai/zen/v1`); every model declares a required `protocol`
- `opencode-go` – OpenCode Go service (defaults to `https://opencode.ai/zen/go/v1`); every model declares a required `protocol`
- `github-copilot` – GitHub Copilot device-flow credential (`credential_ref`), chat by default and opt-in native Responses and Messages (mock-verified)
- `zenmux` – ZenMux gateway (defaults to `https://zenmux.ai/api/v1`); OpenAI pass-through for chat, responses, embeddings, images, and audio
- `openrouter` – OpenRouter gateway (defaults to `https://openrouter.ai/api/v1`); OpenAI pass-through for chat, responses, embeddings, images, and audio

Apart from explicit ingress guardrails and reasoning stripping, pass-through providers rewrite only the top-level `model` JSON field and preserve other request fields, including unknown extension fields. Translated providers reject unsupported top-level request controls rather than silently dropping them; their supported chat fields are `model`, `messages`, `max_tokens`, `temperature`, `top_p`, and `stream`, their supported responses fields are `model`, `input`, `instructions`, `max_output_tokens`, `temperature`, `top_p`, and `stream`, and Gemini embeddings supports `model`, `input`, and `dimensions`.

OpenCode providers share one adapter behind the two explicit types: the type
selects the service, never the URL or credential. `protocol` is `chat`,
`responses`, `messages`, or `gemini` (`gemini` is Zen-only). `chat` and
`responses` protocols are native pass-through and each serve one public
operation; `messages` and `gemini` serve `chat` and `responses` through the
existing conservative translation subsets. A public operation the model's
protocol does not serve is rejected before any upstream I/O. `base_url` is an
optional transport override only and never reclassifies the service. Every
upstream request sends `User-Agent: aiproxy/<version>` unless the provider
declares a `user_agent` override (or `forward_user_agent = true` to forward
the inbound caller `User-Agent` on live inference requests); `opencode-zen` and
`opencode-go` additionally send `x-opencode-session` (a caller-supplied value is forwarded
only when it is 1-128 `[A-Za-z0-9_-]` characters, falling back to a valid
caller `X-Session-Id`, otherwise a fresh per-request
ID is generated) and forward a caller-supplied `x-opencode-client` under the
same validity rule. No other inbound headers or credentials are forwarded.
Public model names look like `zen/glm-5.3` and `go/minimax-m3`:

```hcl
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
```

See `examples/opencode-zen.hcl` and `examples/opencode-go.hcl` for complete
validated configs, including explicit alias targets. See
`examples/github-copilot.hcl` for default chat and Responses and Messages opt-ins
(login first; the config validates only after the sidecar credential exists). See
`examples/zenmux.hcl` for a ZenMux gateway setup.

### ZenMux

`zenmux` targets `https://zenmux.ai/api/v1` by default (`base_url` is an
optional transport override only) and behaves as OpenAI pass-through: it
rewrites only the top-level `model` field, injects the upstream
`Authorization: Bearer` header, and copies the body (including SSE streams)
back. It serves chat, responses, embeddings, images, and audio; inventory and
usage stay proxy-owned.

```hcl
provider "zenmux" "zenmux" {
  api_key = env("ZENMUX_API_KEY")

  model "qwen3-max" {
    upstream_name = "qwen/qwen3-max"
  }
}
```

### OpenRouter

`openrouter` targets `https://openrouter.ai/api/v1` by default (`base_url` is an
optional transport override only) and behaves as OpenAI pass-through: it
rewrites only the top-level `model` field, injects the upstream
`Authorization: Bearer` header, sends OpenRouter attribution headers
(`HTTP-Referer: https://opencode.ai/`, `X-Title: opencode`), and copies the
body (including SSE streams) back. It serves chat, responses, embeddings,
images, and audio; inventory and usage stay proxy-owned.

```hcl
provider "openrouter" "openrouter" {
  api_key = env("OPENROUTER_API_KEY")

  model "qwen3-max" {
    upstream_name = "qwen/qwen3-max"
  }
}
```

### GitHub Copilot

**Hermetically verified; live GitHub compatibility unverified.** Local synthetic
fixtures verify the implementation, not OAuth-app eligibility, direct-Bearer
acceptance, available models, required upstream headers, or exchange/refresh needs.
See [mock-only verification](website/docs/operations.md#mock-only-copilot-verification)
for repeatable checks requiring no real client ID/account. Live verification is
separately deferred in [COPILOT-LIVE-01](docs/tasks/20260927-102347-copilot-live-compatibility.md).

`github-copilot` serves `POST /v1/chat/completions` by default. A declared model
can opt into native `POST /v1/responses` with `capabilities = ["responses"]` or
native `POST /v1/messages` with `["messages"]`. List each operation the model
should serve, including `chat` if needed. All three support JSON and SSE;
model-ID passthrough rules serve chat only. `GET /v1/models` reports local
serving capabilities, and `GET /v1/billing/usage` is proxy-owned.

Provisioning is headless-friendly and explicit:

```sh
aiproxy login github-copilot --client-id YOUR_GITHUB_OAUTH_CLIENT_ID --credential copilot-main
```

This writes a structured sidecar (`<secrets-dir>/copilot-<name>.json`, `0600`)
and never edits HCL or signals a server. Use your own OAuth app client ID
(public device client, no secret). Never reuse another application's client ID.
Then reference the saved login:

```hcl
provider "github-copilot" "copilot" {
  credential_ref {
    name = "copilot-main"
  }

  model "gpt-5.4-nano" {
    display_name = "Copilot Nano"
  }
}
```

`credential_ref.path` defaults to the shared secrets path so the sidecar is
found next to `keys.json`; set it explicitly only for a custom location.
Derived `github-copilot` providers require their own local `credential_ref`
and cannot redefine `base_url` or model definitions (existing-name overlays may
configure reasoning or [fixed upstream headers](website/docs/configuration.md#fixed-upstream-headers)
on static providers). `api_key`/`api_key_ref` and
`protocol` are rejected on Copilot blocks, and
`credential_ref` is rejected on all other types.

Activate with restart or `SIGHUP`; key-file-only changes never affect a
running server until reload, and a failed reload candidate keeps the old
runtime. On upstream `401`/`403`, or after revocation/expiry, re-run the same
`login` command and reload again. `base_url` is an optional transport override
only (default `https://api.githubcopilot.com`). Inference uses
`POST {base}/chat/completions`, `POST {base}/responses`, or `POST {base}/v1/messages`
according to the requested operation. `aiproxy models --provider copilot --upstream`
uses the stored bearer for `GET {base}/models` and shows advertised paths without
changing local capabilities. Each listing loads the current sidecar; an already
running server keeps its loaded credential until reload.
The example model name is illustrative, not a verified available GitHub model.

### Upstream TLS ClientHello

Provider-only `tls_client_hello` changes the upstream TLS ClientHello, not the
HTTP stack or `User-Agent`. Omission or `native` keeps standard Go 1.27 TLS.
The other selectors are `chrome`, `chrome-133`, `safari`, `safari-16.0`, and
`custom`. With pinned uTLS v1.8.2, `chrome` resolves to the bundled Chrome 133
profile and `safari` to Safari 16.0; aliases never fetch a latest browser profile.
Empty, wrong-case, and unknown values are rejected. Firefox, Bun, and generic
BoringSSL selectors are not supported.

```hcl
provider "openai-compatible" "profiled" {
  base_url         = "https://api.example.test/v1"
  api_key          = env("UPSTREAM_API_KEY")
  tls_client_hello = "chrome-133"

  model "example-model" {}
}
```

`custom` requires `tls_client_hello_spec_file`, a strictly validated JSON recipe
loaded and cached at configuration validation, never detected from Bun or read
on requests. Relative references resolve against the config file's directory;
inline `AIPROXY_CONFIG` requires an absolute reference. Declaring the file
attribute on any other selector is invalid, even when empty. Static derived
providers inherit both settings with the endpoint and cannot declare either
locally. Disabled providers' profiles are validated too. Database/API/web UI
providers support built-ins only, including inheritance; custom files remain
operator-owned static configuration.

The selected profile applies to HTTPS inference (including each alias target),
health probes and CLI upstream model discovery. Plain HTTP has no upstream TLS;
an absolute HTTPS health URL still uses the profile. Direct TLS and HTTP/1.1
CONNECT through HTTP or separately verified HTTPS proxies support HTTP/1.1 or
HTTP/2 according to negotiated ALPN. Non-native SOCKS and HTTP/2 CONNECT, QUIC,
resumption and negotiated ALPS are unsupported. Certificate and hostname
verification remain enabled, weak negotiation is rejected, and there is no
profile fallback or cycling. Successful reloads replace profiles for new work
without cutting off admitted requests or streams; failed reloads retain cached
recipes even if their files were replaced.

See the [configuration contract](website/docs/configuration.md#upstream-tls-clienthello),
[local capture workflow](scripts/tls-clienthello/README.md), and complete
[`examples/tls-client-hello.hcl`](examples/tls-client-hello.hcl).
The [measured Bun 1.4.4 fetch recipe and metadata](examples/tls/README.md) cover
Linux x64, three matching fresh Bun/uTLS 1500-byte, HTTP/1.1-only ClientHellos.
They do not establish other Bun versions/APIs, SNI lengths, a full browser/Bun
fingerprint, or live-provider, WAF or bot-detector acceptance.

### Peer Deferred Transport v1

Static `openai-compatible` callers can opt chat JSON/SSE into one peer submission
and incremental finite byte polls; static chat receivers/whole eligible aliases
opt in separately. Other operations stay ordinary. This is not a model capability,
Batch or Responses background mode, and peer control failures never silently
start fresh inference. Storage is bounded and process-local: sticky routing is
required, restart/rolling replacement loses jobs, and cancellation cannot
guarantee external work or billing stopped.

See the [validated two-role configurations](website/docs/configuration.md#peer-deferred-transport-v1),
[versioned API](website/docs/api-reference.md#peer-deferred-transport-v1) and
[deadlines, drain and diagnostics](website/docs/operations.md#peer-deferred-transport-v1).
Opt-ins are static-only and local to each derivative; there are no CLI creation
flags or writable managed/web fields.

### Routing

- Direct model addressing: `<provider-name>/<model-name>`
- Alias addressing: `alias/<alias-name>`
- An alias is a virtual model backed by one or more concrete provider/model targets
- Alias algorithms: `round_robin`, `least_connections`
- Alias session affinity: optional `session_affinity` block pins a session
  (first matching header, e.g. `x-opencode-session`,
  `x-claude-code-session-id`, `session-id`) to a stable pool target as a
  routing hint; cooling/unhealthy targets still fall back and fail over
- Alias failover: retry the next target on transport errors, timeouts, and
  upstream statuses listed in `retry_status_codes`. The default is `500`, `502`,
  `503`, and `504`; configured `4xx` statuses such as `429` can be retried.
  Other upstream `4xx` responses are returned verbatim unless the narrow
  same-target reasoning recovery below applies.
- Scoped encrypted reasoning: optional whole-block `encrypted_reasoning` at
  root/provider/model/alias scope. Direct precedence is model → provider → root →
  built-ins; an explicit alias overrides all of these. Missing blocks inherit;
  `{}` resets to passthrough `true`, mismatch `"fail"` and built-in patterns.
  `passthrough = false` pre-strips supported history; `"strip_and_retry"` allows
  one conditional same-identity recovery for recognized ordinary upstream 400s,
  only with raw opaque request markers, bounded decoded matching and an actual
  changed rewrite. Direct calls make at most 2 attempts and never fail over;
  aliases share one extra attempt total. Explicit alias policies keep a stripped
  body through normal failover; without one, each target starts from the original
  admitted body. Established streams, peer controls and failed inspection never
  authorize recovery. Ordinary text/tool history is retained, but unsigned typed
  thinking/reasoning and chat reasoning fields may also be removed; no output
  decryption or universal plaintext-reasoning preservation is promised.
  See [configuration/examples](website/docs/configuration.md#scoped-encrypted-reasoning),
  [retry/decoding bounds](website/docs/providers-and-routing.md#scoped-encrypted-reasoning),
  [CLI controls](website/docs/operations.md#editing-encrypted-reasoning-policies)
  and [managed API intent](website/docs/api-reference.md#encrypted-reasoning-policy-intent).
  Base provider/model declarations are inherited by value with local policy-only
  overrides. Managed API and provider/model/alias web controls support inherit,
  safe reset and sparse custom declarations. Read-only context describes saved
  state, not unsaved edits or proof of activation; root remains static configuration.

### Not Implemented

- External billing, invoicing, and quota systems. The implemented
  `/v1/billing/usage` endpoint is local in-process usage accounting, not an
  external billing or quota authority.

The server supports live config reload on `SIGHUP` for auth, providers, models,
aliases, root and provider upstream header timeouts, provider TLS ClientHello
profiles and custom recipes, access-log enablement,
root/provider/model/alias encrypted-reasoning policies and fixed upstream headers,
payload-log configuration, metrics config, provider-health config,
ingress-guardrail policy, and
metrics-backed inventory state.
Peer deferred policy can reload subject to live reservation checks; removing its
root and receiver blocks disables new admission while existing controls drain.
Listener address, listener timeout, logging level, and enabling the dashboard
after startup require a restart. Unchanged rate-limit settings preserve existing
buckets; changed rate-limit settings reset limiter state.

See [docs/design.md](docs/design.md) for the full design document.

## Install

### via asdf

```sh
asdf plugin add aiproxy
# or
asdf plugin add aiproxy https://github.com/egose/aiproxy.git
```

Install and activate a version:

```sh
asdf list all aiproxy
asdf install aiproxy <version>
asdf install aiproxy latest
asdf global aiproxy <version>
```

Once installed, the `aiproxy` binary is available directly on your `PATH`:

```sh
aiproxy serve
aiproxy validate
aiproxy configure
aiproxy configure provider
aiproxy serve --config /etc/aiproxy/config.hcl
aiproxy validate --config /etc/aiproxy/config.hcl
aiproxy version
```

By default, the CLI looks for the config file at `$XDG_CONFIG_HOME/aiproxy/config.hcl`,
falling back to `~/.config/aiproxy/config.hcl` when `XDG_CONFIG_HOME` is unset.
Pass `--config` to use a different file. Set `$AIPROXY_CONFIG` to inline HCL to
skip the config file (explicit `--config` overrides it; `serve -d` and
`configure`/`login` file workflows require a file). The config also accepts
HCL's JSON form, which is single-line safe when newlines cannot survive the
transport (for example a single-line input field). Use `aiproxy convert
[target-file]` to translate a config between HCL and JSON. Conversion resolves
`env("VAR")` into literal values, including secrets, and validates the result
before writing. On Linux and macOS, files are published atomically with exact `0600` permissions;
without `--force`, an existing destination is never overwritten, even when
conversions compete. `--force` atomically replaces regular files and tightens
their permissions; symlinks (including dangling links) and non-regular targets
are rejected. Missing parent directories are created with mode `0700` (subject
to umask). Use `-` as the target for stdout, which also contains resolved secrets.
Windows file conversion is rejected before creating files or directories: this
writer cannot guarantee owner-only permissions and atomic replacement there.
Use stdout conversion with a suitably secured external tool to save its output.

Foreground `aiproxy serve` is supported across the advertised release targets.
Linux additionally supports `aiproxy serve -d` and the `aiproxy status`,
`aiproxy stop`, and `aiproxy restart` daemon lifecycle commands. On non-Linux
platforms those daemon lifecycle commands return `daemon lifecycle is
unsupported on this platform`.

## Example Configuration

```hcl
listener "http" "public" {
  address = ":8080"
}

upstream_header_timeout = "120s"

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
    capabilities = ["chat"]
  }

  model "gpt-4.1" {
    display_name = "GPT-4.1"
    capabilities = ["chat", "responses"]
  }

  model "text-embedding-3-large" {
    display_name = "text-embedding-3-large"
    capabilities = ["embeddings"]
  }
}

provider "openai-compatible" "localai" {
  display_name = "LocalAI"
  base_url     = "https://llm.internal/v1"
  upstream_header_timeout = "180s"

  api_key_ref {
    key = "localai"
  }

  model "qwen3-32b" {
    display_name = "Qwen 3 32B"
  }
}

alias "chat_default" {
  algorithm = "round_robin"
  # Optional. Defaults to ["500", "502", "503", "504"] when omitted.
  # Add "429" (shown here with the defaults) to fail over to the next
  # target on upstream rate limits instead of returning 429 verbatim.
  retry_status_codes = ["429", "500", "502", "503", "504"]

  target {
    provider = "openai"
    model    = "gpt-4o-mini"
  }

  target {
    provider = "localai"
    model    = "qwen3-32b"
  }
}
```

## CLI

```sh
aiproxy paths
aiproxy examples
aiproxy login github-copilot --client-id YOUR_GITHUB_OAUTH_CLIENT_ID --credential copilot-main
aiproxy configure
aiproxy configure provider
aiproxy configure provider --config /etc/aiproxy/config.hcl --non-interactive --name backup --type openai-compatible --base-url https://llm.internal/v1 --secrets-key localai --api-key "$LOCALAI_API_KEY" --model qwen3-32b
aiproxy configure provider --config /etc/aiproxy/config.hcl --non-interactive --name backup-2 --type openai-compatible --extends backup --secrets-key backup-2 --api-key "$BACKUP_2_API_KEY"
aiproxy serve --config /etc/aiproxy/config.hcl
aiproxy validate --config /etc/aiproxy/config.hcl
aiproxy version
```

## Config Wizard

Use the built-in configure wizard to create or update the HCL and secrets file
without editing blocks by hand.

Interactive flows:

```sh
aiproxy configure
aiproxy configure provider
aiproxy configure auth
aiproxy configure alias
aiproxy configure upstream
aiproxy configure logging
aiproxy configure dashboard
aiproxy configure multi-tenancy
```

The wizard prompts for the config path first when `--config` is not provided,
defaulting to `$XDG_CONFIG_HOME/aiproxy/config.hcl` and falling back to
`~/.config/aiproxy/config.hcl`.

Supported block workflows:

- `listener`
- `auth`
- `provider`
- `alias`
- `upstream`
- `logging`
- `provider-health`
- `dashboard` and `web_ui`
- `multi_tenancy` and `database`

The **Dashboard & Web UI** entry enables the Dashboard API and embedded app
independently. The **Multi-tenancy** entry configures accounts, workspaces, and
the PostgreSQL reference together. See the
[setup and restart guidance](website/docs/operations.md#dashboard-web-ui-and-multi-tenancy).

Block subcommands also support non-interactive scripting with flags:

```sh
aiproxy configure provider \
  --config /etc/aiproxy/config.hcl \
  --non-interactive \
  --name backup \
  --type openai-compatible \
  --display-name "Backup provider" \
  --base-url https://llm.internal/v1 \
  --upstream-header-timeout 180s \
  --secrets-path /etc/aiproxy/keys.json \
  --secrets-key localai \
  --api-key "$LOCALAI_API_KEY" \
  --model qwen3-32b=qwen/qwen3-32b \
  --model-capabilities qwen3-32b=chat,responses

aiproxy configure provider \
  --config /etc/aiproxy/config.hcl \
  --non-interactive \
  --name zen \
  --type opencode-zen \
  --api-key-env OPENCODE_ZEN_API_KEY \
  --model glm-5.3 \
  --model-protocol glm-5.3=chat

aiproxy configure provider \
  --config /etc/aiproxy/config.hcl \
  --non-interactive \
  --name copilot \
  --type github-copilot \
  --credential copilot-main \
  --model gpt-5.4-nano

aiproxy configure alias \
  --config /etc/aiproxy/config.hcl \
  --non-interactive \
  --name chat_default \
  --algorithm round_robin \
  --target primary/gpt-4o-mini \
  --target backup/qwen3-32b
```

Use `upstream_header_timeout` to control how long the proxy waits for upstream response headers. Provider values override the root value; otherwise the default is 90 seconds. This timeout does not cap response bodies or SSE streams after headers arrive; deferred execution has a separate whole-job deadline.

Upstream inference, health probes, and CLI model discovery follow at most 10 redirects, all within
the original request's origin (same scheme, case-insensitive hostname, and effective
port; omitted ports mean 80 for HTTP and 443 for HTTPS). Cross-origin redirects,
including HTTPS-to-HTTP downgrades and port changes, fail before sending credentials,
custom forwarded headers, or request bodies to the destination. Configure the final
upstream `base_url` directly if a provider redirects to another origin. A blocked
redirect or redirect loop produces an upstream error: direct inference returns
`502`, aliases can try their next configured target, and CLI discovery reports an
error. OAuth login continues to refuse all redirects.

Use root `user_agent` and `forward_user_agent` attributes as defaults for all providers. A provider-level `user_agent` overrides the root value, while `forward_user_agent` is effective when set at either level (there is no per-provider opt-out when the root enables it; set the flag per provider instead).

Use `extends` when several credentials share one provider type, endpoint, timeout, and model inventory. A derived provider keeps the two-label provider form and normally declares `extends`, optional `display_name`, and exactly one local credential (`api_key` or `api_key_ref`):

```hcl
provider "openai-compatible" "nvidia-1" {
  display_name = "Nvidia - j.dev"
  base_url     = "https://integrate.api.nvidia.com/v1"

  api_key_ref { key = "nvidia-1" }

  model "z-ai/glm-5.2" {
    display_name = "GLM 5.2"
    capabilities = ["chat", "responses"]
  }
}

provider "openai-compatible" "nvidia-2" {
  extends      = "nvidia-1"
  display_name = "Nvidia - corean"

  api_key_ref { key = "nvidia-2" }
}
```

Derived providers may appear before or after the base. The base must be enabled, concrete, and the same provider type; inheritance chains are rejected. Aliases still enumerate each provider target explicitly, for example `nvidia-1/z-ai/glm-5.2` and `nvidia-2/z-ai/glm-5.2`.

Static derivatives may also declare local peer deferred opt-ins; neither opt-in
nor provider-level limits are inherited. Managed derivatives cannot extend an
opted-in base. See [peer configuration](website/docs/configuration.md#peer-deferred-transport-v1).

Delete existing blocks with `--delete`:

```sh
aiproxy configure provider --config /etc/aiproxy/config.hcl --delete --name backup
aiproxy configure alias --config /etc/aiproxy/config.hcl --delete --name chat_default
```

## Docker

```sh
docker build -t aiproxy .
docker run --rm \
  -p 8080:8080 \
  -v ./config.hcl:/etc/aiproxy/config.hcl:ro \
  -e OPENAI_API_KEY=... \
  aiproxy
```

## Local Run

Create `config.hcl` then:

```sh
go run ./cmd/aiproxy serve --config config.hcl
```

## Tests

```sh
go test ./...                # unit tests
make vet test               # vet + unit tests
make test-race              # unit tests with the race detector
make integration             # hermetic binary-level integration tests
make docs-contract           # public docs contract matrix check
make lint-workflows          # actionlint, version declared in .tool-versions
```

The repo also includes stub-backed end-to-end tests that run as part of the
normal Go test suite. These use in-process HTTP test servers as upstream
providers so the full request path can be exercised without external services.

Hermetic binary-level integration tests run with local upstream stubs and are
part of normal CI. Real-provider sandbox tests remain separate and optional so
normal test runs do not require paid credentials or real-provider access.

The Test workflow also runs a dedicated PostgreSQL 17 service and race-enabled
tests for `internal/store`, `internal/dbmerge`, `internal/httpapi`, and
`internal/app`. The service must pass `pg_isready` before the job starts; each job
gets an isolated database and dynamically mapped host port. Database tests skip
when `AIPROXY_TEST_DATABASE_URL` is absent and fail on connection/migration errors
when it is set. Use a disposable database: fixtures reset shared tables. Keep
packages serial (`-p 1`) and do not run another test command against the same
database concurrently.

Equivalent local database verification (run from the repository root):

```sh
docker run --detach --rm --name aiproxy-test-postgres \
  -e POSTGRES_USER=aiproxy_test -e POSTGRES_PASSWORD=ci_fixture_only \
  -e POSTGRES_DB=aiproxy_test -p 127.0.0.1:39586:5432 \
  --health-cmd 'pg_isready -U aiproxy_test -d aiproxy_test' \
  --health-interval 5s --health-timeout 5s --health-retries 12 postgres:17
# Wait for this to report healthy before testing:
docker inspect --format '{{.State.Health.Status}}' aiproxy-test-postgres
export AIPROXY_TEST_DATABASE_URL='postgres://aiproxy_test:ci_fixture_only@127.0.0.1:39586/aiproxy_test?sslmode=disable' # pragma: allowlist secret
go test -race -p 1 -count=1 -v ./internal/store ./internal/dbmerge ./internal/httpapi ./internal/app
# For the full Go gates against this same disposable fixture:
GOFLAGS=-p=1 make vet test test-race
# When finished with this fixture:
docker stop aiproxy-test-postgres
unset AIPROXY_TEST_DATABASE_URL
```

Frontend CI uses the repository's shared asdf setup and frozen workspace lockfile.
With the versions from `.tool-versions` installed, run the same commands locally:

```sh
pnpm install --frozen-lockfile
pnpm --filter @aiproxy/web-ui test
pnpm --filter @aiproxy/web-ui typecheck
pnpm --filter @aiproxy/web-ui build
```

`typecheck` runs `tsc -b --force` across both referenced projects: all application
and test sources under `web-ui/src`, plus `vite.config.ts` and `vitest.config.ts`.
Each project retains strict checks and `noEmit`; forcing the check prevents stale
build-info state from bypassing diagnostics. Plain `tsc --noEmit` against the empty
reference-root config does not traverse those projects. The build script runs
this same typecheck before bundling the embedded UI. Serialize UI, host,
integration, and release builds because they share generated output directories.
Go vet/tests also read embedded UI assets: finish UI builds before starting them.

Documentation-only changes run the `Docs Contract` workflow, which executes
`make docs-contract` to keep the public endpoint/provider and capability
matrices synchronized across README, design, website, and agent guidance.

## Environment Variables

Use `env("VAR")` in any string attribute in the HCL config to inline an
environment variable. This is necessary for secrets — do not commit secret
values into the config file.

## API Key Reference Files

When a provider uses `api_key_ref`, the proxy reads the key from a JSON file
mapping string keys to string API keys:

```json
{
  "openai": "sk-...",
  "localai": "secret"
}
```

The file path defaults to `$XDG_CONFIG_HOME/aiproxy/keys.json`, falling back to
`~/.config/aiproxy/keys.json` when `XDG_CONFIG_HOME` is unset. Override it per
provider with `api_key_ref { path = "..." key = "..." }`.

`github-copilot` providers never use `api_key`/`api_key_ref`. They declare
`credential_ref { name = "<login-name>" }` pointing at a sidecar written by
`aiproxy login github-copilot` (`<secrets-dir>/copilot-<name>.json`, `0600`).
`path` is optional and defaults to the same secrets path; the resolved OAuth
token is held in-process after load/restart/`SIGHUP` and never logged.

## Optional Configuration Blocks

### `metrics`

The optional `metrics` block governs Prometheus metric exposure. When present,
`GET /metrics` requires `Authorization: Bearer <token>` with the configured
token; the token is checked independently from API auth client tokens.

```hcl
metrics {
  token = env("AIPROXY_METRICS_TOKEN")
}
```

- The block is optional. When absent, `/metrics` is not exposed.
- An empty token is rejected at config validation; metrics are never exposed
  without a dedicated credential.
- API auth clients (`auth.client` blocks) cannot scrape `/metrics` with their
  own tokens — they are checked against the metrics token separately.

### `dashboard`

The optional `dashboard` block enables the `aiproxy dashboard` TUI and the
`/_internal/dashboard/*` HTTP endpoints on the proxy listener.

```hcl
dashboard {
  token = env("AIPROXY_DASHBOARD_TOKEN")
}
```

- `token` is optional. When omitted, `aiproxy serve` mints a random secret at
  startup and persists it to `$XDG_CONFIG_HOME/aiproxy/dashboard.token`; the
  `dashboard` command reads that file to authenticate. Declared tokens are
  used as-is and the file is not written at startup. If a reload drops a
  previously declared token, the carried-over secret is published to the
  file before the new runtime activates, so tokenless discovery keeps
  working; a persistence failure rejects the reload and keeps the old
  runtime unchanged.
- The `dashboard` command is local-only. It connects to the configured listener
  over loopback plain HTTP with bearer authentication and refuses non-loopback
  listener hosts. Remote dashboard access requires a future explicit transport
  design.
- All dashboard APIs are global, operator-only surfaces: snapshot, logs, payload
  lists/details, quarantine lists/take-once captures, and exception decisions.
  They accept the dashboard bearer secret or, with multi-tenancy enabled, a JWT
  for an active **system administrator**, checked against the current stored user
  on each request. Ordinary users and workspace administrators receive `403`;
  selecting another workspace does not grant access or scope this global data.
  Demotion takes effect immediately; disabled/deleted accounts are rejected even
  while their JWT is unexpired. Invalid credentials receive `401`, or `429` after
  repeated failures. Denied requests cannot consume captures or persist decisions.
  The web UI hides global dashboard navigation for non-operators and keeps
  workspace management available. An ordinary account JWT no longer grants
  dashboard access.

### `ingress_guardrails`

The optional `ingress_guardrails` block enables opt-in secret scanning of
inbound inference requests using the embedded Gitleaks rule set (v8.30.1,
MIT; see `THIRD-PARTY-NOTICES`). When absent or `enabled = false`, request
handling is unchanged.

```hcl
ingress_guardrails {
  enabled        = true
  mode           = "block"
  max_text_bytes = 65536
  max_strings    = 512

  exceptions_file    = "/etc/aiproxy/guardrail-exceptions.json"
  redact_placeholder = "REDACTED"

  quarantine {
    enabled           = true
    max_entries       = 128
    ttl               = "15m"
    max_snippet_bytes = 512
  }
}
```

- `mode` is `block` (default) or `audit`. Block mode rejects flagged or
  unscannable covered requests with `400 secret_blocked` or
  `400 scan_incomplete` and zero upstream I/O; audit mode forwards and only
  records `aiproxy_guardrail_scans_total{operation,mode,outcome}`.
- Coverage is `POST /v1/chat/completions`, `POST /v1/responses` and
  `POST /v1/messages` decoded
  text (message content, tool arguments including one JSON-decoded level,
  tool results, responses instructions/input, messages system/content). Images, audio, embeddings,
  attachments, encoded blobs, response bodies, and SSE streams are out of
  scope. Callers cannot suppress scans with `gitleaks:allow`.
- `max_text_bytes` (1024..32MiB, default 65536) and `max_strings` (1..16384,
  default 512) bound the work; over-limit or canceled scans are visible
  `incomplete` outcomes, never clean scans. Zeros select defaults.
- While enabled, request bodies for covered operations are omitted from
  payload-log entries on all paths. Scanner findings are never logged or
  returned; only rule IDs, counts, and reasons are recorded — unless the
  optional `quarantine` block is enabled (see below).
- Policy changes apply on `SIGHUP`; a failed candidate rejects the reload
  and keeps the active policy. The block has no `aiproxy configure`
  subcommand yet; edit HCL/JSON directly and validate with `make validate`.

#### Guardrail quarantine (`block_id` triage)

Blocked requests normally carry no trace of what matched, which makes
false-positive triage (e.g. `generic-api-key`) guesswork. The optional
`quarantine` block keeps the matched snippets in memory only so an operator
can inspect what was flagged:

- `enabled` defaults to `false`; nothing secret-bearing is retained unless
  it is `true`.
- `max_entries` (1..4096, default 128) bounds memory; oldest entries evict
  first. `ttl` (default `15m`, max `24h`) expires entries; zeros select
  defaults. `max_snippet_bytes` (16..8192, default 512) truncates each kept
  `secret`/`match`/`line`. Only matched snippets are stored — never the
  full request body.
- A blocked flagged request returns `block_id` (`blk_` + 32 hex chars, fresh
  server-side randomness, never the client-controlled `X-Request-Id`) in the
  `400 secret_blocked` error body, and the server log carries
  `block_id=...` alongside `request_id` for correlation. Incomplete scans
  (`scan_incomplete`) never mint a `block_id`.
- Lookup is dashboard-gated: `GET /_internal/dashboard/blocks` lists
  metadata only (`block_id`, time, operation, model, rule IDs, counts — no
  secret text) and `GET /_internal/dashboard/blocks/<block_id>` returns the
  full capture **once** (second read is `404`). The `aiproxy dashboard` TUI
  shows them under the `4:Blocks` tab (`enter` opens, detail is take-once).
- Triage decisions outlive quarantine: open a block in the TUI and press
  `[a]llow` (flag as non-secret), `[s]anitize` (replace with the
  `redact_placeholder` before forwarding upstream), or `[d]eny` (keep
  blocking). The decision fans out to every matched secret in that block and
  is recorded by SHA-256 fingerprint via
  `POST /_internal/dashboard/blocks/<block_id>/decision`. Later requests
  containing a decided secret are allowed, rewritten, or blocked
  accordingly; undecided secrets keep blocking as before.
- Decisions persist in `exceptions_file` (default
  `$XDG_CONFIG_HOME/aiproxy/guardrail-exceptions.json`, shown by
  `aiproxy paths`), which stores only fingerprints, actions, and rule IDs —
  never secret text. `redact_placeholder` defaults to `REDACTED` and is
  rejected at startup when it is itself flagged as a secret. The file
  reloads on `SIGHUP` and rejects the reload when it fails to parse.
- Treat the dashboard token as secret-read capable while quarantine is on:
  anyone holding it can read live matched secrets. Quarantine state is
  process-local (no Redis sharing, lost on restart), and survives `SIGHUP`
  only when its config is unchanged — editing the block rebuilds an empty
  store. Exception decisions are file-backed and survive both.

### `provider { enabled = false }`

Use the optional `enabled` field on a `provider` block to intentionally disable
a provider. Disabled providers are structurally validated (name, type, base
URL, models, capabilities, TLS profiles) but do not require a usable `api_key` or
`api_key_ref`. Enabled providers with an unresolved, empty, or missing
credential fail validation, except `opencode-zen` providers, which may omit
the credential for keyless upstream access (no `Authorization` header is sent).

A declared `deferred_transport` still requires configured `api_key`/`api_key_ref`
even when disabled; its opt-in/limits are validated too.

```hcl
provider "openai" "backup" {
  enabled = false
  model "gpt-4o-mini" {}
}
```

## Notes on Behavior

- `upstream_name` (optional on `model` blocks) lets the proxy-visible model name
  differ from the exact string sent upstream; it defaults to the model block
  label.
- `capabilities` (optional on `model` blocks) lets you narrow the effective
  API surface for a model. Supported values are `chat`, `responses`,
  `embeddings`, `images`, `audio_transcriptions`, and `audio_speech`.
- Provider and alias names are lowercase and must not contain spaces or `/`;
  provider name `alias` is reserved. Model names follow the same lowercase rule
  and may contain `/` when every slash-separated segment is valid.
- Provider `base_url` values must be absolute `https` URLs for remote upstreams.
  Plain `http` is accepted only for loopback development endpoints.
- Listener `address` values must be TCP bind addresses in `host:port` form, not
  URLs. Native TLS and remote dashboard URLs are not configured on the listener.
- A provider with no resolved credential, including an empty `api_key = env("...")`,
  fails validation when the provider is enabled. To intentionally disable a
  provider, set `enabled = false`; disabled providers are still structurally
  validated (name, type, base URL, models, capabilities, TLS profiles) but normally
  do not require a usable credential; a declared peer caller opt-in still requires
  configured `api_key`/`api_key_ref`.
- `/v1/models` returns effective capabilities for both direct models and
  aliases. Alias capabilities are the safe intersection of their target models.
- `/v1/models` also includes richer metadata:
  - direct models include `display_name` and `provider_type`
  - aliases include `alias_targets` summaries with provider, model, and
    resolved display name
- Alias `least_connections` selection is per-process and best-effort; it is not
  coordinated across multiple proxy instances.
- Provider health state is shared in-process across requests and aliases.
  Transient transport failures, upstream request errors, and upstream `5xx`
  responses temporarily mark a provider unhealthy for routing and readiness
  decisions. Configured retryable `4xx` statuses can trigger alias failover but
  do not mark a provider unhealthy. This state is not coordinated across
  multiple proxy instances unless `provider_health.redis_url` is configured.
  When `provider_health.redis_url` is configured and a Redis read fails,
  routing and readiness fall back to a bounded in-process cache
  (`provider_health.cache_ttl`, default 30s) and fail open only when no fresh
  cache entry exists; the fallback and the underlying backend error are
  recorded as Prometheus metrics.
- Direct `<provider>/<model>` requests do not fail over to other targets.
- Alias requests retry the next target on transport errors, timeouts, and
  configured `retry_status_codes` in the `400`-`599` range. The default list is
  `500`, `502`, `503`, and `504`; other upstream `4xx` responses are returned to
  the client verbatim.
- Alias targets honor upstream retry advice (`retry-after-ms` / `Retry-After` /
  exhausted Meta quota headers) as a cross-request cooldown. Any alias-target
  response carrying valid advice records a deadline under the identity
  `(alias, provider, model)`; later alias requests skip cooling targets until
  expiry. A valid positive-integer `retry-after-ms` wins, otherwise standard
  `Retry-After` delay-seconds then HTTP-date is used, otherwise an exhausted
  Meta quota (`x-ratelimit-remaining-tokens` / `x-ratelimit-remaining-requests`
  of `0`) cools for 60s. Malformed, zero, past, or unrepresentable values
  record nothing. When every pool target is actively cooling, the proxy returns a
  generated JSON `429`
  (`{"error":{"type":"upstream_rate_limited","message":"all alias targets cooling, retry after <N>ms"}}`)
  with `Retry-After` (ceiling seconds, min 1) and `retry-after-ms` (ceiling
  milliseconds, min 1) computed from the same earliest _remaining_ delay, with
  zero upstream calls. Cooldown state is process-local (not shared with other
  processes or Redis), shared across that alias's operations, retained across
  `SIGHUP` only for fingerprint-unchanged targets
  (`base_url`, credential, upstream model, protocol), and never consulted or
  populated by direct requests. A retryable failure that newly cools the last
  eligible target becomes synthetic `429` immediately; successes and
  non-retryable errors are returned verbatim and cool only future requests.
  Requests already admitted before advice arrives are not retroactively
  prevented.
- Anthropic providers are translated through the Messages API for both JSON and
  SSE streaming chat completions.
- Gemini providers are translated through `generateContent` and
  `streamGenerateContent?alt=sse` for JSON and SSE streaming chat completions.
- `POST /v1/embeddings` is currently implemented for `openai`,
  `openai-compatible`, and `gemini` providers. Requests targeting `anthropic`
  models return a client-visible unsupported-operation error.
- `POST /v1/images/generations` is currently implemented for `openai` and
  `openai-compatible` providers. Requests targeting translated providers return
  a client-visible unsupported-operation error.
- `POST /v1/audio/transcriptions` is currently implemented for `openai` and
  `openai-compatible` providers. Requests targeting translated providers return
  a client-visible unsupported-operation error.
- `POST /v1/audio/speech` is currently implemented for `openai` and
  `openai-compatible` providers. Requests targeting translated providers return
  a client-visible unsupported-operation error.
- `POST /v1/responses` is currently implemented for `openai`,
  `openai-compatible`, `anthropic`, and `gemini` providers. The translated
  provider path supports a conservative request subset for both JSON and
  streaming responses.
- `opencode-zen` and `opencode-go` serve `POST /v1/chat/completions` and
  `POST /v1/responses` per model protocol: `chat` serves chat only,
  `responses` serves responses only, `messages` serves `chat`, `responses`
  and native `POST /v1/messages`, and `gemini` (Zen only) serves both through
  the existing conservative translation
  subsets. Any other operation/protocol combination, including `embeddings`,
  `images`, and audio on both OpenCode types, is rejected before upstream I/O.
- `opencode-zen` and `opencode-go` send `x-opencode-session` on every upstream request for prompt
  caching. Callers may supply their own session value (1-128 characters of
  `[A-Za-z0-9_-]`), falling back to a valid caller `X-Session-Id`; missing or invalid values get a fresh per-request ID, never
  a shared global session. A caller-supplied `x-opencode-client` is forwarded
  under the same validity rule. Any provider type may declare `user_agent` to
  override the default `aiproxy/<version>` upstream `User-Agent`, or set
  `forward_user_agent = true` to forward the inbound caller `User-Agent`
  instead (explicit `user_agent` takes precedence).
- Direct `<provider>/<model>` requests never cross OpenCode services. Upstream
  Go quota/limit errors are returned to the client like any other upstream
  error; only explicitly configured aliases retry another target, and the proxy
  never reroutes to the other service on its own. The upstream console setting
  that spends Zen balance past Go limits is an account setting, not proxy
  routing. Model catalogs are static configuration; the proxy performs no
  runtime catalog sync.
- `github-copilot` rejects operations the model has not enabled before upstream
  I/O. Direct failures do not change targets; aliases follow the standard retry
  policy. Chat, Responses, and Messages use the stored Copilot bearer, effective
  `User-Agent`, and operation-specific version, intent, and image handling.
  Responses and Messages omit initiator, client identity, and beta metadata
  from fixed and forwarded headers. Messages keeps native thinking and tools
  and sets `Anthropic-Version: 2023-06-01`. See
  [Copilot routing](website/docs/providers-and-routing.md#github-copilot).
- `/metrics` exposes Prometheus-format metrics for provider selection, alias
  retries, skipped providers, readiness state, startup inventory gauges for
  build version / auth mode / provider types / alias algorithms, explicit
  readiness reason gauges, inbound HTTP request counts / latency by method and
  path, request / response body size histograms,
  streaming response counts / duration, proxy-generated HTTP error counts by
  endpoint and error type, alias in-flight request gauges by target, provider
  health gauges, upstream request counts / latency / response body size by
  operation and provider, provider health backend error counts, and provider
  health fallback counts by operation and reason. `/metrics` requires a
  dedicated bearer token declared in a `metrics { token = env("...") }` block;
  `GET /metrics` without a valid `Authorization: Bearer <token>` header returns
  `401`. The metrics token is independent of API auth client tokens.
- API keys and client bearer tokens are never logged.
- The interactive `aiproxy dashboard` command calls `/_internal/dashboard/*` on
  the same listener as the proxy API. It derives a local plain-HTTP URL from the
  TCP bind address, maps wildcard binds such as `:8080` and `0.0.0.0:8080` to
  loopback, and refuses concrete non-loopback hosts. HTTPS and remote dashboard
  transports are not supported by the current configuration model. Repeated
  invalid dashboard tokens are rate limited with `429` and a `Retry-After`
  header.

## Deferred / Planned

See the "Deferred Features" section in [docs/design.md](docs/design.md) for the
full list, including external billing/invoicing, quotas, translated-provider
image and audio endpoints, and Anthropic embeddings.
