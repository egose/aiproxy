---
sidebar_position: 4
---

# Providers and Routing

`aiproxy` separates the client-facing model name from the concrete upstream target.

That separation is what allows the proxy to expose a stable public catalog while still changing providers, upstream identifiers, or pool composition over time.

## Public Model Names

Clients use one of two forms:

- `<provider-name>/<model-name>` for direct routing
- `alias/<alias-name>` for proxy-managed routing

Provider and alias names are lowercase and must not contain spaces or `/`.
Model names are lowercase, must not contain spaces, and may contain `/` when
every slash-separated segment follows the same lowercase name rule.

## Direct Routing

Direct requests such as `openai/gpt-4.1` address one provider and do not fail
over. An exact literal `model` definition always wins, even if the caller is
denied, the operation is unsupported, or the upstream returns an error.

On an exact miss, [model-ID passthrough](configuration.md#model-id-passthrough)
can admit a direct request if the enabled static provider has **exactly one**
matching rule, the operation is declared on that rule, and the static bearer
has its separate grant (or the operator opted into file-only anonymous use).
The provider prefix selects the configured provider and its credential policy.
OpenCode rules pin the protocol in configuration; neither the ID nor caller
metadata can choose a protocol or switch between Zen and Go. Body-based
adapters send the unchanged suffix in `model`. Gemini and Zen's `gemini`
protocol instead use it as one bare ID segment in a fixed upstream path.
Rule calls use ordinary transport, including SSE where supported, and never
fail over to a different provider, model or protocol or use peer deferred transport.

No match, overlapping matches, or a rule the caller cannot use preserve the
same literal miss: `403 forbidden` if `allowed_models` excludes the name,
otherwise `404 model_not_found`. Rule order, operation and grants never break
a tie. Even a match with the wrong ID shape for its protocol counts toward
ambiguity. The server logs ambiguity without exposing rule details in the
client response.

Rules do not discover or register upstream models. If the upstream returns
`404` for an unknown ID, the proxy uses its usual upstream error handling
without trying another model. If the upstream later serves that ID, a matching
request can work without changing or reloading the proxy configuration. The
rule label is for grants and [unpriced usage grouping](api-reference.md#usage-and-scope),
not a model registration. Alias targets, inherited models and peer receiver
models still require literal definitions.

## Alias Routing

Aliases expose a virtual model name backed by one or more concrete targets.

```hcl
alias "chat_default" {
  algorithm = "round_robin"

  target {
    provider = "openai"
    model    = "gpt-4o-mini"
  }

  target {
    provider = "anthropic"
    model    = "claude-sonnet"
  }
}
```

When every provider exposes the same model name, the `providers`/`model` shorthand expands to one target per provider:

```hcl
alias "chat_default" {
  algorithm = "round_robin"
  providers = ["primary", "backup"]
  model     = "gpt-4o-mini"
}
```

The shorthand cannot be combined with `target` blocks and supports the full alias feature set (`retry_status_codes`, `session_affinity`, `encrypted_reasoning`, and [fixed upstream headers](configuration.md#fixed-upstream-headers)).

Aliases are useful when you want:

- simple failover
- pool-based routing
- a stable client-facing model name while changing upstream inventory

Examples:

- `alias/chat_default`
- `alias/chat_fallback`

## Alias Algorithms

- `round_robin`: rotates through targets in process-local order
- `least_connections`: picks the target with the fewest in-flight requests in the current process

`least_connections` is best-effort and not coordinated across instances.

If you run multiple proxy instances, each instance makes its own routing decision locally.

## Failover Rules

Alias requests retry the next target when the selected target fails with:

- transport errors
- timeouts
- upstream responses whose status code is listed in `retry_status_codes`

By default `retry_status_codes` is `["500", "502", "503", "504"]`, so only those common `5xx` responses trigger status-based failover. Add codes like `"429"` to also retry on rate-limited responses.

Alias requests do not fail over on other upstream `4xx` responses. Outside the
conditional same-target reasoning recovery below, those are returned to the client as-is.

This avoids masking client-side request problems as routing problems.

Retryable `4xx` statuses are an alias failover policy only. They do not mark the provider unhealthy; provider health is mutated by transport/upstream request errors and upstream `5xx` responses.

<a id="alias-encrypted-reasoning"></a>

## Scoped Encrypted Reasoning

Clients may replay caller-bound opaque history (`encrypted_content`, signatures,
redacted thinking) that another credential cannot use. Optional
`encrypted_reasoning` blocks at root/provider/model/alias scope control this for
`POST /v1/chat/completions` and `POST /v1/responses`, including direct requests.
Native `POST /v1/messages`, embeddings, images and audio are unaffected.

Direct precedence is **model → provider → root → built-ins**; alias precedence
adds an **explicit alias** first, otherwise resolves the selected target's
policy. Missing blocks inherit. Empty blocks reset to passthrough `true`,
mismatch `"fail"` and built-in patterns. All blocks replace wholesale, so
omitted members use built-ins, not lower-layer values. See the
[full validated example and pattern bounds](configuration.md#scoped-encrypted-reasoning).

For example, add this explicit alias to that full example:

```hcl title="reasoning-alias.hcl"
alias "routing_recovery" {
  algorithm = "round_robin"
  encrypted_reasoning {
    on_caller_mismatch = "strip_and_retry"
  }
  target {
    provider = "primary"
    model    = "chat"
  }
  target {
    provider = "secondary"
    model    = "chat"
  }
}
```

### Conditional Recovery And Attempt Bounds

With passthrough enabled and `on_caller_mismatch = "strip_and_retry"`, recovery
requires **all** of:

1. An ordinary non-streaming upstream **400** response, before downstream commitment.
2. Raw opaque markers in the submitted request (`encrypted_content`,
   `redacted_thinking`, `redacted_content`, or `"signature"`).
3. A configured case-insensitive substring in the first 64 KiB of successfully
   decoded response text.
4. A supported stripping rewrite that actually changes the request, with the
   request context and any peer execution budget still live.

It retries the **same provider, credential, endpoint, upstream model and
protocol**, under the same request context. Marker presence alone or a matching
message alone is insufficient. An immediate ordinary 400 response to a
`stream: true` request can qualify; an established SSE stream is **never**
retried. Unrelated/non-400 errors, peer submit/poll/replay/control outcomes,
cancellation, exhausted budgets and unchanged rewrites cannot authorize recovery.
Definite terminal peer inference results remain subject to these gates.

- **Direct:** at most **2** inference attempts; no target change, alias
  cooldown lookup/write, or alias failover.
- **Alias with N normally attempted targets:** at most **N + 1** inference
  attempts. The single extra recovery is shared across the entire request,
  not replenished per target; ordinary failover remains governed by
  transport errors/timeouts/`retry_status_codes`.
- **Explicit alias policy:** once stripped, that body stays stripped through
  normal failover, including pre-stripping. An empty alias block is still explicit.
- **No alias policy:** each selected target starts from the immutable admitted
  (already ingress-guardrailed, when configured) original body. A target's
  stripping cannot suppress a later target's passthrough override. The one
  recovery allowance is still shared.
- **`passthrough = false`:** pre-strip before the first covered inference
  attempt; it adds no recovery call and consumes none of that allowance.
  Normal alias failover may still make multiple calls.

Inspection accepts gzip/x-gzip, raw deflate, Brotli and zstd, up to four
Content-Encoding entries, 256 bytes of encoding metadata, and 1 MiB of decoded
data per layer; zstd windows are capped at 1 MiB. Unsupported, corrupt or
over-budget encodings skip recovery. If recovery is not performed, inspection
preserves the original response bytes/headers; ordinary alias failover may
still discard that response under its separate rules.

### Stripping Boundary

The existing helper retains ordinary message text and tool history, but removes
supported opaque items **and** typed unsigned thinking/reasoning items and chat
`reasoning`/`reasoning_content` fields. Recovery's raw opaque-marker gate does
not require a signature on every removed item; pre-stripping does not require
that gate at all. This can lose reasoning continuity even for the original
credential. It neither decrypts outputs nor guarantees preservation of every
plaintext reasoning summary. With no policy anywhere, built-ins preserve the
existing no-recovery behavior.

## Upstream Retry Cooldown

Alias targets additionally honor upstream retry advice as a cross-request cooldown, so a throttled upstream is not called again until its deadline expires.

- Identity: each deadline is keyed by `(alias, provider, model)`, alias-local
  and shared across that alias's operations. Direct `<provider>/<model>`
  requests never consult or populate cooldown state and never fail over.
- Triggers: any alias-target response carrying valid advice records or extends
  a deadline, regardless of status. Successes are still returned normally;
  advice affects future selection only. Transport errors without a response,
  pre-I/O validation errors, and client-canceled contexts record nothing.
- Parsing and precedence: a valid positive-integer `retry-after-ms` wins;
  otherwise standard `Retry-After` (delay-seconds, then HTTP-date) is used;
  otherwise exhausted Meta quota (`x-ratelimit-remaining-tokens` or
  `x-ratelimit-remaining-requests` of `0`) cools for 60s since those headers
  carry no reset time. Header names are case-insensitive; the first valid
  value wins per header. Zero, malformed, past, or unrepresentable (overflow)
  values record no cooldown from that header, falling back to the next source.
  There is no configured maximum duration, only overflow protection.
- Selection: cooling targets are excluded alongside already-tried targets for
  both `round_robin` and `least_connections`, rechecked before dispatch.
  Expired advice no longer excludes a target.
- All-cooling response: when every pool target has an active cooldown and no
  response has been committed, the proxy returns a generated JSON `429`
  (`type: upstream_rate_limited`) with both `Retry-After` (ceiling seconds,
  min 1) and `retry-after-ms` (ceiling milliseconds, min 1) computed from the
  same earliest _remaining_ delay (`deadline - now`), so clients are never told
  to retry early. The stored deadline uses the original delay; the response
  uses the remaining delay. Zero upstream calls occur and skipped targets gain
  no upstream attribution. A mixed pool of cooling plus otherwise-unhealthy
  targets keeps the existing exhaustion behavior instead of synthetic `429`.
- Terminal policy: a retryable failure (per that alias's `retry_status_codes`)
  that newly cools the last eligible target is discarded and becomes synthetic
  `429` immediately. A success or non-retryable error is always returned
  verbatim even when its advice completes all-cooling coverage; only subsequent
  requests observe synthetic `429`.
- Lifetime and reload: cooldown state is process-local with no Redis sharing,
  persistence, or cross-process coordination (like `least_connections`, each
  instance decides locally). Effective identity additionally includes resolved
  `base_url`, credential, upstream model, and protocol; deadlines survive
  `SIGHUP` for fingerprint-unchanged targets (algorithm and
  `retry_status_codes` changes do not invalidate them), are dropped for
  removed/changed targets, and are untouched by failed reloads. In-flight
  requests admitted before advice arrives cannot be retroactively prevented.
- Cooldown never marks providers unhealthy and never adds `429` to
  `retry_status_codes` on its own.

## Provider Types

| Provider type       | Behavior                           | Notes                                                                                        |
| ------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------- |
| `openai`            | Pass-through OpenAI adapter        | Sends OpenAI-style requests upstream                                                         |
| `openai-compatible` | Pass-through compatible adapter    | Requires `base_url`                                                                          |
| `anthropic`         | Translated + native messages       | Supports chat, responses and native messages                                                 |
| `gemini`            | Translated provider-native adapter | Supports chat, responses, and embeddings                                                     |
| `opencode-zen`      | Native or translated, per protocol | Requires per-model `protocol`; Zen service                                                   |
| `opencode-go`       | Native or translated, per protocol | Requires per-model `protocol`; Go service                                                    |
| `github-copilot`    | Native pass-through                | Device-flow login; chat by default, per-model Responses and Messages opt-ins (mock-verified) |
| `zenmux`            | Pass-through OpenAI adapter        | Defaults to `https://zenmux.ai/api/v1`                                                       |
| `openrouter`        | Pass-through OpenAI adapter        | Defaults to `https://openrouter.ai/api/v1`                                                   |

For `openai`, `openai-compatible`, `zenmux`, and `openrouter`, the proxy stays close to pass-through behavior. For translated providers, the proxy maps between the public OpenAI-style contract and the provider-native request and response shape.

Apart from explicitly configured ingress guardrails and reasoning stripping,
pass-through providers preserve request JSON values and unknown extension fields,
rewriting the top-level `model` before forwarding. Malformed JSON, non-object
JSON bodies, and duplicate top-level `model` keys are rejected. Rule calls
have additional [selector checks](api-reference.md#direct-model-id-passthrough);
those checks do not change literal or alias payload handling.

Translated providers intentionally support a conservative OpenAI-style request subset. Unsupported top-level controls such as `tools`, `tool_choice`, `response_format`, `logprobs`, `parallel_tool_calls`, and unknown extension fields are rejected with `invalid_request` instead of being silently dropped.

Translated chat completions support these top-level request fields: `model`, `messages`, `max_tokens`, `temperature`, `top_p`, and `stream`. Message roles are limited to `system`, `user`, and `assistant`, and content may be text or arrays of text parts.

Translated responses support these top-level request fields: `model`, `input`, `instructions`, `max_output_tokens`, `temperature`, `top_p`, and `stream`. Input may be a string or an array of message items with text content.

Gemini translated embeddings support these top-level request fields: `model`, `input`, and `dimensions`. Input may be a string or an array of strings.

## OpenCode Zen And Go

`opencode-zen` and `opencode-go` share one adapter behind two explicit types.
The type selects the service, never the URL or credential:

- `opencode-zen` defaults to `https://opencode.ai/zen/v1`
- `opencode-go` defaults to `https://opencode.ai/zen/go/v1`

`base_url` is an optional transport override only (same absolute-URL and
loopback rules as other providers). An override never reclassifies the
service: auth, header, and protocol behavior stay type-driven.

Every literal model and passthrough rule declares a required `protocol`:

| `protocol`  | Upstream request                                                                                                         | Serves public operations           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| `chat`      | `POST <base>/chat/completions`, model rewrite, JSON/SSE pass-through                                                     | `chat` only                        |
| `responses` | `POST <base>/responses`, model rewrite, JSON/SSE pass-through                                                            | `responses` only                   |
| `messages`  | `POST <base>/messages`, model rewrite, JSON/SSE native passthrough (plus Messages translation subset for chat/responses) | `chat`, `responses` and `messages` |
| `gemini`    | `POST <base>/models/<upstream>:generateContent` (JSON) / `:streamGenerateContent?alt=sse` (SSE); Zen only                | `chat` and `responses`             |

A public operation the declared protocol does not serve is rejected before
upstream I/O, as are `embeddings`, `images`, and audio operations on both
OpenCode types. A rule must also list the operation in `capabilities`; it
does not inherit a model's protocol or defaults. The same model name may use
different protocols per service (for example `minimax-m3`, which uses `chat`
on Zen and `messages` on Go), so routing comes from explicit configuration,
never from the model name. There is no generic `opencode` type.

### Session And Client Requirements

Every upstream request sends `User-Agent: aiproxy/<version>` unless the
provider declares a `user_agent` override (any provider type, validated as
1-256 printable ASCII characters) or sets `forward_user_agent = true` to
forward the inbound caller value on live inference requests; the
inbound `User-Agent` is never forwarded implicitly, so matching a first-party
client fingerprint is always an explicit operator choice. Both
`opencode-zen` and `opencode-go` additionally send `x-opencode-session` for
prompt caching: a caller-supplied `x-opencode-session` is forwarded as-is when it is 1-128
characters of `[A-Za-z0-9_-]`; otherwise the caller's `X-Session-Id` is adopted
when valid, and only then does the proxy generate a fresh
per-request `ses_` + 128-bit hex ID. A caller-supplied `x-opencode-client`
is forwarded under the same validity rule and omitted otherwise. Missing or invalid values never fail the
request and never create shared cross-client state. No other inbound headers
or credentials are forwarded.

### Quota Errors, Failover, And Static Catalogs

Direct `<provider>/<model>` requests never cross services: a request for
`zen/glm-5.3` either reaches Zen or fails with a clear error. Upstream Go
quota/limit errors are returned to the client like any other upstream error;
only explicitly configured aliases retry another target, for example an alias
spanning `zen` and `go` targets. The upstream console setting that spends Zen
balance past Go limits is an account setting, not permission for the proxy to
reroute requests. Model catalogs are static configuration validated at load;
the proxy performs no runtime catalog sync and advertises no universal model
support beyond what is configured.

### OpenCode Client Image Input

When OpenCode uses the proxy as a custom OpenAI-compatible provider, image
handling is decided client-side before any proxy I/O. If the OpenCode model
entry lacks image input, OpenCode replaces the attachment with
`ERROR: Cannot read "image.png" (this model does not support image input). Inform the user.`,
which the model then paraphrases as `I can't read image.png ...`. This text is
neither a proxy error nor an upstream refusal; no image bytes leave the client.

Declare vision explicitly in `opencode.json` for each proxied vision model:

```json
"provider": {
  "aiproxy": {
    "npm": "@ai-sdk/openai-compatible",
    "api": "http://localhost:8080/v1",
    "models": {
      "zen/muse-spark-1.3-contributor-free": {
        "modalities": { "input": ["text", "image"], "output": ["text"] }
      }
    }
  }
}
```

Proxy notes: `chat` and `responses` protocols are native pass-through and
preserve `image_url`/`input_image` bodies with only the `model` field
rewritten. `messages` and `gemini` protocols use the conservative text-only
translation subset and reject image parts with `400 invalid_request`
(`unsupported content part type`) before upstream I/O. `GET /v1/models`
advertises proxy operations (`chat`, `responses`), never client vision
modalities, so the OpenCode side must be configured as above.

## GitHub Copilot

**Hermetically verified; live GitHub compatibility unverified.** Local fixtures
verify implementation behavior, not application entitlement, direct-Bearer access,
required GitHub headers, model availability, or exchange/refresh needs. See
[mock-only verification](operations.md#mock-only-copilot-verification). Example
model names are illustrative; live verification remains separately deferred.

`github-copilot` uses a saved device-flow login for native JSON and SSE:

| Public POST            | Upstream POST             | Model capability              |
| ---------------------- | ------------------------- | ----------------------------- |
| `/v1/chat/completions` | `{base}/chat/completions` | `chat` (default)              |
| `/v1/responses`        | `{base}/responses`        | `responses` (explicit opt-in) |
| `/v1/messages`         | `{base}/v1/messages`      | `messages` (explicit opt-in)  |

Omitting `capabilities` or setting `[]` enables chat. Use `["responses"]` for
a Responses-only model, `["messages"]` for a Messages-only model, or list
multiple capabilities when the upstream model offers multiple endpoints. This
works for declared HCL/JSON models and managed models in the web provider form
or admin API. An alias serves the operations common to all its targets. Copilot
models do not use `protocol`, and model-ID passthrough rules remain chat-only.
The default base is `https://api.githubcopilot.com`; a `base_url` override
retains its path prefix and uses the same credential and header policy. A
base ending in `/v1` or `/v1/` uses that segment once for Messages.

Provisioning uses your own public OAuth client ID (no secret):

```sh
aiproxy login github-copilot --client-id YOUR_GITHUB_OAUTH_CLIENT_ID --credential copilot-main
```

The command prints the verification URI and user code, waits for
authorization, then writes `<secrets-dir>/copilot-<name>.json` (`0600`)
without editing HCL or signaling a server. It is headless-friendly over SSH:
copy the URI/code to a browser, authorize, and return. Never reuse another
application's client ID.

Reference the saved login from config:

```hcl
provider "github-copilot" "copilot" {
  credential_ref {
    name = "copilot-main"
  }

  model "gpt-5.4-nano" {}
}
```

`credential_ref.path` defaults to the shared secrets path. Derived Copilot
providers require their own local `credential_ref`. The token activates on
restart/`SIGHUP`; sidecar-only changes are inert until reload, failed reloads
keep the old runtime, and upstream `401`/`403` means re-run `login` with the
same client ID/name and reload. All three operations use the stored bearer and
the configured `user_agent` or `forward_user_agent` policy. Chat uses
`X-GitHub-Api-Version: 2026-06-01`, `OpenAI-Intent: conversation-edits`, and
`X-Initiator: user`. Responses and Messages use `X-GitHub-Api-Version: 2026-08-01`
and select `Accept` from `stream`:

- Responses uses `OpenAI-Intent: conversation` and sets `Copilot-Vision-Request: true`
  for `input_image` parts in `input[].content` or in tool-result output. It omits
  Anthropic version and beta headers. See the [Responses example](config-examples.md#opt-in-to-native-responses).
- Messages uses `OpenAI-Intent: messages-proxy` and fixed `Anthropic-Version: 2023-06-01`.
  It sets `Copilot-Vision-Request: true` for `image` blocks in `messages[].content`
  or in a `tool_result` block's `content`. It forwards native thinking and tool
  blocks without encrypted-reasoning stripping. See the [Messages example](config-examples.md#opt-in-to-native-messages).

Responses and Messages protect these operation-specific headers from both
[fixed upstream headers](configuration.md#fixed-upstream-headers) and
`forward_headers`, and omit beta, initiator, Copilot identity, and interaction
metadata. Other allowed headers keep their normal precedence. Beta-dependent
features and access to tools, thinking, caching, and vision are unverified live.

Run `aiproxy models -p '<provider-label>' --upstream` with the configured
provider label to query `GET {base}/models` using the saved login. The listing
shows recognized paths from each model's `supported_endpoints`:
`/chat/completions`, `/responses`, and `/v1/messages`. `unknown` means the
list is missing, malformed, empty, or contains no recognized paths. The
`configured as` and `not in config` markers describe local model mappings.
The listing is advisory: it leaves configuration and serving capabilities
unchanged and does not establish entitlement or inference success.

When troubleshooting Copilot inference:

- Local `404 model_not_found`: check the public `<provider-label>/<model-name>`
  in the proxy's model list (`GET /v1/models` with the caller's credentials).
  An upstream model ID is not automatically available through the proxy.
- Local `400 unsupported_operation`: the model resolved. Check its local
  `capabilities`; advertised `/responses` and `/v1/messages` paths still require
  explicit opt-in.
- Upstream error after dispatch: check the configured `upstream_name` (or
  model name when omitted) against the listed upstream ID and check whether
  the model advertises the requested endpoint. Verify the configured credential
  has access to that model and endpoint. With access logging enabled, the
  `upstream request finished` entry for a direct call includes any status
  received from Copilot.

With multi-tenancy enabled, the web provider form offers Connect GitHub as a
database alternative to the CLI sidecar above: enter the same explicitly
supplied public OAuth client ID, approve at the shown URL with the shown code,
then save the provider to apply. The server stores the result as an
AES-GCM-encrypted database credential (same database encryption key required
on every instance); the browser never receives tokens. Unfinished sessions
expire and are reaped by a bounded per-minute cleanup, and activation applies
to the receiving instance only. See [Operations](operations.md) for the
Connect GitHub details and [mock-only verification](operations.md#mock-only-copilot-verification).

## ZenMux

`zenmux` is an OpenAI pass-through gateway defaulting to
`https://zenmux.ai/api/v1`. `base_url` is an optional transport override only.
It serves chat, responses, embeddings, images, and audio with the same
model-rewrite and `Authorization: Bearer` behavior as `openai`. See
`examples/zenmux.hcl` for a complete config.

## OpenRouter

`openrouter` is an OpenAI pass-through gateway defaulting to
`https://openrouter.ai/api/v1`. `base_url` is an optional transport override
only. It serves chat, responses, embeddings, images, and audio with the same
model-rewrite and `Authorization: Bearer` behavior as `openai`, and
additionally sends OpenRouter attribution headers (`HTTP-Referer:
https://opencode.ai/`, `X-Title: opencode`) on upstream inference requests.

## Model Capabilities

Capabilities describe which proxy operations a model may serve.

Supported values:

- `chat`
- `responses`
- `embeddings`
- `images`
- `audio_transcriptions`
- `audio_speech`

If `capabilities` is omitted, the proxy derives defaults from the provider type and then enforces operation support at request time.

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

Set explicit capabilities when you want the public catalog to reflect a narrower contract than the provider's default behavior, or to opt into one of the additional supported capabilities for that provider type. On `opencode-zen` and `opencode-go` the omitted default for a literal model is protocol-aware (`chat` serves `chat`, `responses` serves `responses`, `messages` serves `chat`, `responses` and `messages`, `gemini` serves `chat` and `responses`), and capabilities outside the protocol-served set fail validation. Rules must declare their capabilities explicitly. `POST /v1/messages` serves native Anthropic-shaped payloads on `anthropic`, `messages`-protocol Zen/Go routes, and Copilot models that explicitly enable `messages`. On Copilot, this capability is available only on declared models.

## `GET /v1/models` Metadata

The model catalog includes only literal direct models and aliases available to
the caller. Rule labels and matched IDs that lack a literal definition do not
appear, even after successful inference. No automatic upstream discovery runs
to populate the catalog.

For direct models, the response includes metadata such as:

- `display_name`
- `provider_type`
- effective `capabilities`

For aliases, the response includes:

- effective `capabilities`
- `alias_targets` summaries with provider, model, and resolved display name

Alias capabilities are the intersection of every target's capabilities. That means an alias only advertises operations that all of its targets can safely serve.
