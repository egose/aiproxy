---
sidebar_position: 3
---

# Configuration

`aiproxy` uses labeled HCL blocks. The core building blocks are:

- `listener "http" "public"`
- `auth "main"`
- `logging`
- `provider "<type>" "<name>"`
- `alias "<name>"`
- optional root/provider/model/alias `upstream_headers` map
- optional root/provider/model/alias `encrypted_reasoning` policy
- optional `deferred` executor policy

## Mental Model

Think about the config in five layers:

1. `listener` defines how the proxy accepts traffic.
2. `auth` defines who may call it.
3. `logging` defines structured log verbosity and request lifecycle access logging.
4. `provider` blocks define upstream systems and their models.
5. `alias` blocks define the client-facing virtual models used for routing and failover.

## Example

```hcl
listener "http" "public" {
  address = ":8080"

  timeouts {
    read_header = "10s"
    idle        = "60s"
    write       = "0s"
  }
}

upstream_header_timeout = "120s"

user_agent = "my-proxy/1.0"

auth "main" {
  mode = "bearer_static"

  rate_limit {
    requests_per_minute = 120
    burst               = 120
  }

  client "internal-app" {
    token          = env("AIPROXY_CLIENT_TOKEN")
    tenant         = "internal"
    allowed_models = ["alias/chat_default", "openai/gpt-4.1"]
  }
}

logging {
  level      = "info"
  access_log = true
}

provider "openai" "openai" {
  display_name = "OpenAI"
  api_key      = env("OPENAI_API_KEY")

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

## Listener

The listener block configures the inbound HTTP server.

- `address` sets the listen address such as `:8080`
- `timeouts` configures read, idle, and write timeouts

Listener address and timeout changes still require a restart, even though runtime state such as auth, providers, models, aliases, encrypted-reasoning policies, fixed upstream headers, upstream header timeouts, access-log enablement, metrics, and provider-health config can reload on `SIGHUP`. Logging level changes and enabling the dashboard after startup also require a restart.

For most deployments, one HTTP listener is enough.

## Logging

The optional `logging` block controls structured application logs.

- `level` accepts `debug`, `info`, `warn`, or `error`
- `access_log` enables or disables request lifecycle logs such as request received, upstream request start and finish, and response sent or stream start and finish

Defaults:

- `level = "info"`
- `access_log = true`

The nested `payload_log` block is optional and disabled by default. When
enabled, the proxy appends one JSON object per line (JSONL) per inference
request with full request/response headers and bodies:

```hcl
logging {
  level      = "info"
  access_log = true

  payload_log {
    enabled        = true
    dir            = "/var/log/aiproxy/payloads"
    rotation       = "daily"
    retention      = "168h"
    max_body_bytes = 1048576

    mongodb {
      uri        = env("AIPROXY_PAYLOAD_MONGO_URI")
      database   = "aiproxy"
      collection = "payloads"
      timeout    = "5s"
    }
  }
}
```

- `enabled` defaults to `false`; nothing is written unless it is `true`
- `dir` selects the disk backend and holds the `payload-<date>.jsonl` files.
  When enabled, at least one of `dir` or `mongodb.uri` is required: set only
  `dir` for disk logging, only `mongodb` for MongoDB-only logging, or both to
  fan out to both backends. Omit `dir` (or leave it empty) to disable the disk
  backend.
- `redact_guardrail_bodies` defaults to `false`. When `true` and an ingress
  guardrail policy is enabled, chat-completions/responses/messages bodies are
  logged with gitleaks-flagged text replaced by the guardrail
  `redact_placeholder` instead of being omitted entirely (see
  [operations → payload logging](operations.md#payload-logging) for the exact
  semantics and limits). Bodies that were not scanned (early rejections) or
  could not be scanned completely or safely redacted stay omitted. Logging-only
  CLI edits preserve a declared `true` or `false` value.
- The optional nested `mongodb` block selects the MongoDB backend, which
  inserts one document per inference request with the same JSON field names as
  the disk entries. It is disabled when `uri` is empty, so keep the secret in
  the environment and reference it with `env("...")`. `database` defaults to
  `"aiproxy"`, `collection` to `"payloads"`, and `timeout` (per-operation
  connect/ping/insert timeout, Go duration string) to `"5s"`. Recording is
  best-effort: a MongoDB outage after startup is dropped without failing the
  request, but a bad URI fails startup fast. Consider an index on
  `{request_id: 1}` for single-request lookups.
- `rotation` splits files by datetime to bound single-file growth: `daily`
  writes `payload-YYYYMMDD.jsonl`, `hourly` writes `payload-YYYYMMDD-HH.jsonl`
  (UTC). Defaults to `daily`.
- `retention` is the configurable file retention period (Go duration string,
  default `"168h"` / 7 days). Files whose modification time is older than the
  retention window are deleted on rotation and by an hourly background sweep.
  `0` (for example `"0s"`) keeps files forever.
- `max_body_bytes` caps the stored bytes per request/response body
  (default `1048576`); larger bodies are truncated and marked
  `"truncated": true`. `0` stores full bodies. Binary bodies are base64
  encoded.
- `authorization`, `proxy-authorization`, `cookie`, `set-cookie`, and
  `x-api-key` header values are always recorded as `[REDACTED]`. Applied
  [fixed header](#fixed-upstream-headers) values are also redacted in the
  proxy's upstream-request header capture.

Payload-log changes apply on `SIGHUP` reload without a restart.

## Auth

Supported inbound auth modes:

- `none`
- `bearer_static`

`none` allows anonymous inference only when multi-tenancy is disabled. With
`multi_tenancy` enabled it is a management-only choice: model discovery,
inference, billing usage, and deferred controls require workspace-scoped bearer
authentication and return `401` in `none` mode. Browser sign-in uses separate
session credentials.

Use `bearer_static` to serve inference with multi-tenancy enabled. It validates
bearer tokens from statically configured `client` blocks and, with multi-tenancy,
database-issued keys. File-managed providers, models, and aliases belong to
**System**; an HCL client can use only System's catalog. A database key can use
only its owning workspace, even if a system administrator issued it.

Each static client may also define:

- `tenant`
- `allowed_models`
- `allowed_model_passthroughs` (named [rule grants](#model-id-passthrough),
  separate from `allowed_models`)

The optional `rate_limit` block is local and in-memory:

- In `bearer_static` mode, each configured client and each database key gets its
  own bucket, even if they have the same name. A database key's bucket follows
  its UUID across token rotation when rate settings remain unchanged. A deleted
  key's replacement gets a new bucket.
- In `none` mode, all requests share the anonymous bucket.

`allowed_models` narrows access to literal public names (`<provider>/<model>` or
`alias/<name>`). Omit it or use `[]` for all literal models and aliases in the
credential's own workspace. An alias can be allowed without granting its
target names separately, but every target must still be available in the same
workspace, as must a derived provider's base. An invalid cross-workspace pool
is unavailable as a whole, not a partially usable fallback route. Without
multi-tenancy, the allowlist applies to the file-only catalog as before.

## Providers

Providers always use two labels:

```hcl
provider "<type>" "<name>" {}
```

Common attributes:

- `display_name`
- `base_url` for `openai-compatible` (required), and as an optional transport
  override for `opencode-zen`, `opencode-go`, `github-copilot`, `zenmux`, and
  `openrouter` (each defaults to its service prefix, e.g.
  `https://zenmux.ai/api/v1` and `https://openrouter.ai/api/v1`)
- `allow_insecure_base_url` to accept a non-loopback plain-HTTP `base_url`
  (provider-only, default `false`; see below)
- `user_agent` as an optional upstream `User-Agent` override for any provider
  type (defaults to `aiproxy/<version>`)
- `forward_user_agent` to forward the inbound caller `User-Agent` upstream on
  live inference requests instead of the default (explicit `user_agent` wins)
- `forward_authorization` to use the caller's `Authorization` header instead of
  a configured upstream key (provider-only, default `false`; see below)
- `extends` for restricted provider inheritance
- `api_key`
- `api_key_ref`
- `credential_ref` for `github-copilot` only (saved device-flow login)
- `upstream_header_timeout`
- `upstream_headers` for [fixed header values on static inference](#fixed-upstream-headers)
- `tls_client_hello` (provider-only upstream TLS profile; see below)
- `tls_client_hello_spec_file` (required only for static `custom` profiles)
- `encrypted_reasoning` (whole-block policy; also supported at root, model and
  alias scopes; see [Scoped Encrypted Reasoning](#scoped-encrypted-reasoning))
- `deferred_transport` (static-only caller compatibility default; prefer a
  model-level block) / `deferred_receiver` (provider-only executor opt-in;
  see [Peer Deferred Transport v1](#peer-deferred-transport-v1))
- `enabled` (optional, default `true`)
- nested `model` blocks (OpenCode models additionally require `protocol`)
- nested `model_passthrough` rules (only on [eligible static providers](#model-id-passthrough))

Providers normally declare exactly one of `api_key` or `api_key_ref`. Enabled
providers with unresolved, empty, or missing credentials fail validation, with
these exceptions: providers with `forward_authorization = true` require no
configured credential, and `opencode-zen` providers may omit the credential entirely for
keyless upstream access, in which case the proxy sends no `Authorization`
header. To
intentionally disable a provider, declare `enabled = false`; disabled
providers are still validated for structure, URL, models, capabilities and TLS profiles,
but they normally do not require a usable credential. A declared
`deferred_transport` on a provider or any of its models still requires a
configured `api_key` or `api_key_ref`, including on a disabled provider.

### Tenant-Managed Upstreams

For invite-only onboarding, explicitly set `allow_public_registration = false`
inside `multi_tenancy`. A bare HCL `multi_tenancy {}` enables tenancy and defaults public
password registration to **true**; the configure wizard defaults it to **false**
for new setups and preserves existing choices. Neither setting enables OIDC
just-in-time provisioning: SSO signs in existing accounts only, including users
who redeem an invitation first. With registration closed, recipients can still
paste a separately delivered one-time code on the clean `/invite` page.
See [invitation and SSO admission](api-reference.md#invitation-onboarding).

Enabling tenancy does not configure a funded workspace budget or assign a payer.
Database serving changes reconcile across replicas with a fixed 30-second
freshness admission deadline; there is no configurable stale-serving bypass.
See [bounded replica convergence](operations.md#bounded-replica-convergence)
for independent key revocation, readiness and file-rollout limitations.
Database user/team quotas are owner-scoped completion-based admission thresholds,
not hard spending limits; ownerless keys and static/HCL traffic have no such
quota scope. See the [spending contract](operations.md#spending-contract-owner-quotas-not-funded-workspace-caps)
before offering usage limits.

With multi-tenancy enabled, **non-System database providers are denied outbound
access by default**. The operator approves exact public HTTPS origins in the
HCL or JSON config, never through a provider API or tenant portal field:

```hcl title="tenant-upstream-policy.hcl"
listener "http" "public" { address = "127.0.0.1:8080" }
auth "main" {
  mode = "bearer_static"
  client "operator" { token = env("AIPROXY_OPERATOR_TOKEN") }
}
database { url = env("AIPROXY_DATABASE_URL") }
multi_tenancy {
  allow_public_registration = false
  allowed_upstream_origins = [
    "https://api.openai.com",
    "https://api.githubcopilot.com",
    "https://probe.example.com:8443",
  ]
}
```

The equivalent JSON config uses the same attribute and the usual bare `env()`
values:

```json title="tenant-upstream-policy.json"
{
  "listener": { "http": { "public": { "address": "127.0.0.1:8080" } } },
  "auth": {
    "main": {
      "mode": "bearer_static",
      "client": { "operator": { "token": env("AIPROXY_OPERATOR_TOKEN") } }
    }
  },
  "database": { "url": env("AIPROXY_DATABASE_URL") },
  "multi_tenancy": {
    "allow_public_registration": false,
    "allowed_upstream_origins": [
      "https://api.openai.com",
      "https://api.githubcopilot.com",
      "https://probe.example.com:8443"
    ]
  }
}
```

Omission or `[]` approves nothing. At most **128** unique origins are accepted.
An entry contains only `https://hostname[:port]`: no wildcard, path (even `/`),
userinfo, query or fragment. Hostnames are ASCII fully qualified names without a
trailing dot; local/internal names and non-public IP literals are rejected.
Matching uses the exact scheme, case-insensitive hostname and numeric port;
omitted HTTPS port and `:443` are equivalent. A parent domain does not approve
subdomains, and another port requires its own entry.

The effective upstream URL, including provider-type defaults and inherited
settings, must match an approval. Relative health paths use that upstream
origin; an absolute health URL needs its own exact approval. This policy applies
to the **destination workspace**, including edits authored by global
administrators, disabled rows, credential-only updates and startup/reload of
existing rows. It does not grant System or foreign provider/model/alias access,
inheritance, or credential rights.

Tenant providers may use their own write-only, encrypted database API keys,
their own encrypted Copilot device-flow database credentials, or supported
keyless Zen access. Nonempty host `api_key_ref` and sidecar `credential_ref`
references, `forward_authorization = true` and
`allow_insecure_base_url = true` are reserved for System. Approval does not
override those restrictions. The portal hides these controls in tenant
workspaces; the server enforces them independently.

Every new restricted connection resolves DNS, rejects the **entire** answer set
if any address is non-public, then dials only the validated numeric IPs while
retaining the original TLS hostname/SNI and certificate verification. Loopback,
private, link-local, metadata, multicast, documentation/reserved and transition
addresses are rejected, including mapped IPv4 and IPv6 answers. DNS lookup and
TCP attempts share a 30-second budget and at most 64 answers are accepted.
Environment HTTP/HTTPS/SOCKS proxies are not used for tenant upstreams. Native
and built-in TLS profiles use this same restriction. Existing same-origin
redirects remain supported; even a separately approved origin cannot be reached
by a cross-origin redirect.

`LoadFile`, operator inline config and HCL/JSON conversion use the same approval
validation. Conversion preserves the attribute and resolves `env()` as usual;
none of these operations proves DNS reachability or sends a probe. Runtime IP
enforcement is not a validation-time DNS check. System-managed providers, HCL
providers and file-only operation retain their trusted transport/credential
behavior. See [upgrade and preflight](operations.md#tenant-provider-policy-upgrade).

### Forwarding Client Authorization

```hcl
provider "openai-compatible" "custom" {
  base_url = "https://upstream.example.com/v1"
  forward_authorization = true

  model "chat" {}
}
```

`forward_authorization` is supported by `openai`, `openai-compatible`,
`opencode-zen`, `opencode-go`, `zenmux`, and `openrouter`. It is not supported
by `anthropic`, `gemini`, or `github-copilot`. There is no root-level default;
derived providers must opt in locally rather than inherit it.

When enabled, live inference forwards exactly one nonempty, valid client
`Authorization` header unchanged, including its authentication scheme. Missing,
blank, repeated, oversized (over 4096 bytes), or invalid header values return
`400` before upstream I/O, without credential fallback or alias failover.
Configuring `api_key`, `api_key_ref`, or another credential alongside this mode
is rejected. `Authorization` remains forbidden in `forward_headers`.

**Proxy authentication still runs first.** With bearer or JWT authentication,
the same token used to authenticate to aiproxy is sent upstream. Enable this
only for trusted upstreams; for clients supplying upstream tokens directly,
`auth` mode `none` requires separate access protection. Background health probes
and CLI upstream model discovery have no caller header and do not forward it.
Alias health and cooldown state remain shared across callers, not per forwarded
credential. Authorization-mode changes apply on successful `SIGHUP` reload.

The CLI supports `aiproxy configure provider --non-interactive ...
--forward-authorization` and `--forward-authorization=false`. Administrative
provider POST/PUT in the **System workspace** also accepts `forward_authorization`; existing credentials
must be explicitly cleared when switching modes. Existing databases require
`aiproxy migrate up` to apply the additive forwarding-column migration.

### Allowing Plain-HTTP Upstreams

```hcl
provider "openai-compatible" "incluster" {
  base_url = "http://llm.internal.my-ns.svc.cluster.local/v1"
  allow_insecure_base_url = true
  api_key_ref { key = "localai" }

  model "chat" {}
}
```

`base_url` must normally be `https`, with `http` allowed only for loopback
hosts (`localhost`, `127.0.0.1`, `::1`). Setting `allow_insecure_base_url = true`
on a provider opts that provider into a non-loopback plain-HTTP upstream. This
exists for trusted transport-local networks, most commonly another Service in
the same Kubernetes namespace. There is no root-level default, environment
variable, or CLI bypass; the opt-in is per provider and explicit.

**Credentials and payloads travel unencrypted.** Only enable this for networks
where cleartext HTTP is acceptable. For trusted System/HCL providers, `https`
base URLs are always allowed and
the flag has no effect on them; non-http(s) schemes, userinfo, and
non-absolute URLs remain rejected. Derived providers cannot declare the
attribute — it is inherited from the base provider together with the base URL.
The admin API rejects explicit `true` and `false` on derived providers. Changing
a concrete database provider to a derived one clears its omitted local flag;
stored derived rows with a true local override are rejected during catalog load.

The CLI supports `aiproxy configure provider --non-interactive ...
--allow-insecure-base-url` (and `--allow-insecure-base-url=false`), with a
plain-HTTP confirmation prompt in interactive flows. Administrative provider
POST/PUT in the **System workspace** also accepts `allow_insecure_base_url`, and existing databases require
`aiproxy migrate up` to apply the additive column migration.

GitHub Copilot is **hermetically verified; live GitHub compatibility unverified**.
Config validation resolves local credentials; it does not prove GitHub entitlement
or model availability. See [mock-only verification](operations.md#mock-only-copilot-verification)
for checks requiring no real client ID/account.

`github-copilot` never uses `api_key`/`api_key_ref`. Provision with
`aiproxy login github-copilot --client-id <id> --credential <name>` (your own
public OAuth client ID, no secret), then reference the saved login:

```hcl
provider "github-copilot" "copilot" {
  credential_ref {
    name = "copilot-main"
  }

  model "gpt-5.4-nano" {}
}
```

`credential_ref.path` is optional and defaults to the shared secrets path so
the `copilot-<name>.json` sidecar is found next to `keys.json`. Derived
Copilot providers require their own local `credential_ref`. The token
activates on restart/`SIGHUP`; re-run `login` with the same client ID/name
and reload on `401`/`403`, revocation, or expiry.

Copilot models with omitted or empty `capabilities` default to `chat`. On a
declared model in HCL, JSON, or the managed catalog, set
`capabilities = ["responses"]` for native Responses or `["messages"]` for
native Messages. When a model supports several operations, list each one you
want to expose, such as `["chat", "responses", "messages"]`.
Copilot does not accept `protocol`; model-ID passthrough rules remain
chat-only. See [Copilot routing](providers-and-routing.md#github-copilot) for
the mock-verified operation and discovery behavior.

```hcl
provider "openai" "backup" {
  enabled = false
  model "gpt-4o-mini" {}
}
```

Provider `base_url` values must be absolute `https` URLs for remote upstreams.
Plain `http` is accepted only for loopback development endpoints such as
`localhost`, `127.0.0.1`, or `::1`. `openai-compatible` requires `base_url`;
`opencode-zen` and `opencode-go` default to their service prefixes
(`https://opencode.ai/zen/v1` and `https://opencode.ai/zen/go/v1`) and accept
`base_url` only as a transport override for tests and custom gateways. An
override never changes service selection, auth, or header behavior.
`github-copilot` defaults to `https://api.githubcopilot.com` with the same
transport-override-only `base_url` rule. `zenmux` defaults to
`https://zenmux.ai/api/v1` with the same transport-override-only rule.
`openrouter` defaults to `https://openrouter.ai/api/v1` with the same
transport-override-only rule.

Provider names are part of the public model string, so keep them stable and machine-friendly.

### OpenCode Zen And Go

`opencode-zen` and `opencode-go` share one adapter behind two explicit types;
the type selects the service, never the URL or credential. Every model
declares a required `protocol` (`chat`, `responses`, `messages`, or `gemini`;
`gemini` is Zen-only):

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

Public model names are `zen/glm-5.3` and `go/minimax-m3`. `chat` and
`responses` protocols are native pass-through serving one public operation
each; `messages` is native Anthropic passthrough for `POST /v1/messages` (plus
conservative translation for `chat` and `responses`) and `gemini` serves `chat`
and `responses` through the
existing conservative translation subsets. Anything else, including
`embeddings`, `images`, and audio on both OpenCode types, is rejected before
upstream I/O. `opencode-zen` and `opencode-go` send `x-opencode-session` on every upstream
request (caller values are forwarded only when valid, falling back to a valid
caller `X-Session-Id`, otherwise a fresh
per-request ID is generated); direct requests never cross services, and only
explicitly configured aliases retry another target. See
[Providers and Routing](providers-and-routing.md) for the full contract and
`examples/opencode-zen.hcl` / `examples/opencode-go.hcl` for complete
validated configs.

### Provider Inheritance

Use `extends` when several accounts share the same provider type, endpoint, timeout, and model inventory but need separate credentials:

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
```

A derived provider may be declared before or after its base. It normally declares `extends`, optional `display_name`, and exactly one local credential, either `api_key` or `api_key_ref`. It inherits the base provider type, `base_url`, effective upstream header timeout, TLS ClientHello settings/profile, enabled state, and model definitions.

`github-copilot` derivatives instead require a local `credential_ref`; they cannot redefine `base_url` or model definitions, but may use existing-name reasoning and fixed-header overlays on static providers. `credential_ref` is rejected on all other types, and `api_key`/`api_key_ref` are rejected on Copilot blocks.

The type label remains required and must match the base. The base must exist, be enabled, and must not itself use `extends`; inheritance chains are rejected. Local `base_url`, `upstream_header_timeout`, `tls_client_hello`, `tls_client_hello_spec_file`, and `enabled` declarations are rejected instead of ignored, including explicit TLS defaults. Local `model` declarations are rejected except for existing-name policy overlays described below.

With multi-tenancy enabled, these HCL providers and their models belong only to
System. Database-managed inheritance requires a base in the derived provider's
own workspace, even when a global administrator authors the row or the
derivative is disabled. Tenant providers cannot inherit System provider/model
inventory or another tenant's inventory. Alias targets, including shorthand, have the same
workspace restriction. Provider and alias names remain globally unique:
startup/reload rejects a static/managed name collision, including disabled
providers, instead of replacing or reassigning a resource. File-only operation
is unchanged. Existing deployments should run
[`validate --check-db` before upgrading](operations.md#workspace-isolation-upgrade-and-recovery).

Derived providers are flattened during config loading and reload. After a successful load, direct model strings, health, metrics, billing, and dashboard inventory use the derived provider's own name. Aliases still list each provider target explicitly.

Derived providers can neither declare nor inherit [model-ID passthrough
rules](#model-id-passthrough). The base must have at least one literal model.

Declared base provider/model reasoning policies are copied by value. A local
provider `encrypted_reasoning` block replaces the inherited provider block, but
an inherited model block still outranks it. Override/reset that model with a
local existing-name `model` overlay; removing the overlay restores the base
model declaration, not necessarily the child's provider policy.

Static derivatives inherit model definitions, **not** base provider or model
deferred caller opt-ins, receiver opt-ins/limits, or fixed header maps. An
existing-name model overlay may contain `encrypted_reasoning`,
`deferred_transport`, and `upstream_headers` in any valid combination (at most
one of each, at least one total). New model
names, definition fields (`upstream_name`, `display_name`, `protocol`,
`capabilities`, `pricing`), empty model overlays and duplicate overlays are
rejected, even if a forbidden field is empty, null or a default value.

A local provider caller compatibility default is still supported on a static
derivative. With no local model block or provider default, the inherited model
uses ordinary transport. Local caller blocks use standard caller defaults;
local provider-only `deferred_receiver` blocks use root defaults. See the
[exact-tested overlay example](#local-static-derivative-overlays).
Managed derivatives cannot extend a base carrying any provider/model caller
setting or receiver opt-in.

## Scoped Encrypted Reasoning

An optional unlabeled `encrypted_reasoning` block controls replayed reasoning
history for `POST /v1/chat/completions` and `POST /v1/responses`. It can be
declared at **root, provider, model, or alias** scope, including on disabled
providers. It does not enable a model capability or decrypt upstream outputs.
Native `POST /v1/messages` and all other operations are unaffected.

- Direct precedence: **model → provider → root → built-in defaults**.
- Alias precedence: **explicit alias → selected model → selected provider →
  root → built-in defaults**. Without an alias block, resolution happens per
  selected target, not from the first member of the pool.
- A missing block inherits. A present empty `encrypted_reasoning {}` resets to
  safe built-ins and stops inheritance. Blocks replace **wholesale**: omitted
  members use built-ins, never members of the lower-priority block.

| Member               | Built-in default    | Meaning                                                                                                |
| -------------------- | ------------------- | ------------------------------------------------------------------------------------------------------ |
| `passthrough`        | `true`              | Send history intact; `false` pre-strips supported reasoning shapes without adding a recovery attempt.  |
| `on_caller_mismatch` | `"fail"`            | `"strip_and_retry"` permits one conditional same-target recovery. Explicit `""` also selects `"fail"`. |
| `match_messages`     | Built-in substrings | A nonempty list replaces built-ins; omitted or `[]` uses built-ins.                                    |

Patterns are literal case-insensitive substrings, trimmed and lowercased before
validation/matching. Supply at most 16, each **4–256 Go string bytes after
normalization**, unique case-insensitively. Keep them specific; this is not
general error recovery. Built-ins are `not issued to this caller`,
`invalid_encrypted_content`, `could not be verified`, `could not be decrypted`,
`item_id did not match`, and `invalid signature`. Unknown members, wrong types,
duplicate/case-variant keys and invalid blocks are rejected.

This complete example uses environment-supplied credentials and loopback stub
URLs; config validation makes no upstream calls. It is also shipped as
`examples/scoped-encrypted-reasoning.hcl`.

```hcl title="scoped-encrypted-reasoning.hcl"
listener "http" "public" {
  address = "127.0.0.1:8080"
}

auth "main" {
  mode = "bearer_static"
  client "application" {
    token = env("AIPROXY_CLIENT_TOKEN")
  }
}

encrypted_reasoning {
  on_caller_mismatch = "strip_and_retry"
  match_messages    = ["  Caller binding mismatch  "]
}

provider "openai-compatible" "primary" {
  base_url = "http://127.0.0.1:18081/v1"
  api_key  = env("UPSTREAM_API_KEY")

  encrypted_reasoning {
    passthrough = false
  }

  model "chat" {}
  model "recover" {
    encrypted_reasoning {
      on_caller_mismatch = "strip_and_retry"
    }
  }
  model "safe" {
    encrypted_reasoning {}
  }
}

provider "openai-compatible" "secondary" {
  extends = "primary"
  api_key = env("SECONDARY_UPSTREAM_API_KEY")

  encrypted_reasoning {}

  model "chat" {
    encrypted_reasoning {
      on_caller_mismatch = "strip_and_retry"
      match_messages    = []
    }
  }
  model "safe" {
    encrypted_reasoning {
      passthrough = false
    }
  }
}

provider "openai-compatible" "inherited" {
  extends = "primary"
  api_key = env("SECONDARY_UPSTREAM_API_KEY")
}

provider "openai-compatible" "root-only" {
  base_url = "http://127.0.0.1:18082/v1"
  api_key  = env("UPSTREAM_API_KEY")
  model "chat" {}
}

alias "target_policy" {
  algorithm = "round_robin"
  providers = ["primary", "secondary"]
  model     = "chat"
}

alias "safe_pool" {
  algorithm = "round_robin"
  providers = ["primary", "secondary"]
  model     = "recover"
  encrypted_reasoning {}
}

alias "recover_pool" {
  algorithm = "round_robin"
  providers = ["primary", "secondary"]
  model     = "recover"
  encrypted_reasoning {
    on_caller_mismatch = "strip_and_retry"
  }
}
```

Here `primary/chat` strips with built-in `"fail"` and built-in patterns, not
the root's retry/custom pattern. `primary/safe` resets to passthrough/fail.
`secondary/recover` retains its inherited model retry policy despite the child
provider reset. `secondary/chat` is a local model retry override with default
patterns; `secondary/safe` strips via a local model override. `root-only/chat`
uses the root's normalized `caller binding mismatch` pattern.
`inherited/chat` copies the base provider strip policy; `inherited/safe` copies
the base model reset, with no local declarations.
`alias/safe_pool` resets the entire pool; `alias/target_policy` instead uses
each selected target's policy.

Removing a static block/key resumes inheritance; static HCL does not use
`encrypted_reasoning = null`, and static JSON null policies are rejected.
Managed provider/model/alias policies have
[explicit nullable administrative semantics](api-reference.md#encrypted-reasoning-policy-intent),
including sparse derivative model overlays. Root remains static-only. The
CLI supports [inherit/reset/override editing](operations.md#editing-encrypted-reasoning-policies).
Managed provider/model/alias web forms also offer inherit, safe reset and sparse
custom controls, with inherited definitions and static rows read-only. Effective
context describes saved state, not unsaved resolution or proof of activation;
an undeclared alias remains target-dependent.

**Stripping is lossy.** Ordinary message text and tool history are retained,
but supported typed thinking/reasoning items and chat `reasoning`/
`reasoning_content` fields can be removed even without their own signature.
Do not assume universal plaintext-reasoning preservation. See
[recovery gates, streaming and alias budgets](providers-and-routing.md#scoped-encrypted-reasoning)
before enabling retry or pre-stripping.

## Fixed Upstream Headers

Use `upstream_headers` to set operator-chosen header values on inference HTTP
requests to **static providers**. It is an attribute at root, provider, model,
and alias scope in HCL and JSON, including `$AIPROXY_CONFIG`.

| Route                       | Highest to lowest priority, per header name                                                  |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| Direct model                | Model → provider → root → permitted caller value                                             |
| Alias                       | Alias → selected target's model → selected target's provider → root → permitted caller value |
| Static model-ID passthrough | Provider → root → permitted caller value                                                     |

Names match case-insensitively. A fixed value is sent once and replaces all
caller values for that name, even when `forward_headers` permits it. With no
fixed value for a name, normal caller forwarding is unchanged. Maps merge by
name, not as whole maps: omission and `{}` both add no local overrides. There
is no deletion marker. The proxy resolves headers after authorization and
routing. On alias failover it keeps the alias overrides but recomputes the
provider/model layers for the new target. Same-target reasoning recovery uses
the same fixed values.

Declare an object, not a block, list, or `null`. Each map and each effective
fixed set is limited to 32 names and 16 KiB of
name/value bytes. Names must be valid HTTP field names of at most 128 bytes
and unique within a map; values must be nonblank strings of at most 4096 bytes
without control characters. Invalid declarations, including on disabled
providers, and over-budget effective sets reject the config. Names reserved by
`forward_headers` (including auth, framing, and `User-Agent`), `Accept-Encoding`,
private deferred fields, and known adapter-owned headers on applicable targets
are not configurable here. Use the dedicated credential and user-agent settings
for those headers.

Example in HCL:

```hcl title="fixed-upstream-headers.hcl"
upstream_headers = {
  "X-App-Name"    = "internal"
  "X-Environment" = "production"
}
forward_headers = ["X-App-Name", "X-Request-Tag"]

listener "http" "public" { address = "127.0.0.1:8080" }
auth "main" {
  mode = "bearer_static"
  client "client" { token = env("AIPROXY_CLIENT_TOKEN") }
}

provider "openai-compatible" "primary" {
  base_url = "https://gateway.example/v1"
  api_key  = env("PRIMARY_UPSTREAM_API_KEY")
  upstream_headers = {
    "X-App-Name"       = "primary"
    "X-Upstream-Group" = env("PRIMARY_UPSTREAM_GROUP")
  }
  model "chat" {
    upstream_name    = "chat-model"
    upstream_headers = { "x-app-name" = "primary-chat" }
  }
}

provider "openai-compatible" "backup" {
  extends = "primary"
  api_key = env("BACKUP_UPSTREAM_API_KEY")
  model "chat" {
    upstream_headers = { "X-Account-Label" = "backup-chat" }
  }
}

alias "public-chat" {
  algorithm        = "round_robin"
  providers        = ["primary", "backup"]
  model            = "chat"
  upstream_headers = { "x-app-name" = "public-chat" }
}
```

Equivalent JSON (`env()` is written bare, as in the rest of the config):

```json title="fixed-upstream-headers.json"
{
  "upstream_headers": { "X-App-Name": "internal", "X-Environment": "production" },
  "forward_headers": ["X-App-Name", "X-Request-Tag"],
  "listener": { "http": { "public": { "address": "127.0.0.1:8080" } } },
  "auth": { "main": { "mode": "bearer_static", "client": { "client": { "token": env("AIPROXY_CLIENT_TOKEN") } } } },
  "provider": {
    "openai-compatible": {
      "primary": {
        "base_url": "https://gateway.example/v1",
        "api_key": env("PRIMARY_UPSTREAM_API_KEY"),
        "upstream_headers": { "X-App-Name": "primary", "X-Upstream-Group": env("PRIMARY_UPSTREAM_GROUP") },
        "model": { "chat": { "upstream_name": "chat-model", "upstream_headers": { "x-app-name": "primary-chat" } } }
      },
      "backup": {
        "extends": "primary",
        "api_key": env("BACKUP_UPSTREAM_API_KEY"),
        "model": { "chat": { "upstream_headers": { "X-Account-Label": "backup-chat" } } }
      }
    }
  },
  "alias": {
    "public-chat": {
      "algorithm": "round_robin",
      "providers": ["primary", "backup"],
      "model": "chat",
      "upstream_headers": { "x-app-name": "public-chat" }
    }
  }
}
```

Here `primary/chat` sends `X-App-Name: primary-chat`, whereas `backup/chat`
sends `X-App-Name: internal`. Static derivatives do not inherit base provider
or model maps; they may declare their own provider maps and existing-name
model overlays. Either alias target sends `X-App-Name: public-chat`, not a
caller's `X-App-Name`, and can still forward a permitted `X-Request-Tag`.
Both targets send `X-Environment`, but only `primary` sends `X-Upstream-Group`.

Fixed headers are not sent on health probes, upstream model discovery, or
OAuth/device requests. They are not sent in outgoing deferred peer control
headers or submit metadata. A deferred receiver applies its **own** scopes
when its local inference targets a static provider. No database-managed
provider receives fixed headers, including System providers, derivatives of
static providers, or targets of static aliases. A managed alias supplies no
alias-level overrides; any otherwise-authorized static target still uses its
root/provider/model values. Authorization is unchanged.

Send fixed headers only to trusted upstreams. Root or alias values must be safe
for every eligible destination, including fallbacks. Prefer HTTPS for sensitive
values. The proxy masks applied values in its **upstream-request header capture**
only; it cannot redact upstream logs or values the upstream echoes in a response
body. There are no admin/API/dashboard fields or CLI editing flags for this map.
Supported in-place `configure` edits to HCL preserve retained map expressions
and `env()` spelling without showing their values in previews. Explicit
`aiproxy convert` resolves `env()` and may write secrets to the output, including
stdout; protect the result.

All four scopes reload together on a successful `SIGHUP`. A rejected candidate
leaves the old values active, and admitted requests (including later failover
attempts) keep their original snapshot. With the example variables set, run
`aiproxy validate --config fixed-upstream-headers.hcl` (or `.json`) before reload.

## Upstream Header Timeout

`upstream_header_timeout` controls how long the proxy waits for upstream response headers. It accepts Go duration strings such as `30s`, `2m`, or `1h`.

You can set it globally at the root or override it per provider:

```hcl
upstream_header_timeout = "120s"

provider "openai" "openai" {
  upstream_header_timeout = "180s"
}
```

Precedence is provider value, then root value, then the 90-second default. The timeout applies only until response headers arrive; it does not cap JSON or streaming response bodies after headers are received. Deferred execution has a separate whole-job deadline. Root and provider timeout changes apply on a successful `SIGHUP` reload.

## Peer Deferred Transport v1

This opt-in replaces a silent, long-lived **caller proxy → executor proxy** chat
request with one submission and bounded finite polls. End clients still call
`POST /v1/chat/completions` with their original `stream` choice and receive ordinary
JSON or SSE. It is a transport extension, **not a model capability, Batch API, or
Responses background mode**.

| Role / operation | Opt-in and behavior                                                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Caller           | Static `openai-compatible` model with local `deferred_transport`, or its provider's local compatibility default; chat JSON/SSE only                    |
| Executor         | Root `deferred` plus a static `deferred_receiver` provider and a chat-capable model; uses the existing adapter                                         |
| Caller aliases   | May mix ordinary and deferred targets; peer control failures never authorize a new inference attempt                                                   |
| Executor aliases | Every configured target must be static, receiver-opted-in and chat-capable, with no caller opt-in; mixed pools are rejected, not filtered or reordered |
| Other operations | Use ordinary transport and existing capability checks, even on a caller-opted-in model                                                                 |

The caller's `upstream_name` names the executor's **public** model, such as
`primary/chat` or `alias/peer_chat`. Executor aliases advertise the minimum
execution timeout and result limit of the entire target pool.

All three settings are unlabeled blocks, supported in HCL, JSON and inline
`AIPROXY_CONFIG`. Block presence enables the opt-in; there is no `enabled`
attribute, and null declarations are invalid. A caller-only proxy does not need a
root `deferred` block. An executor requires `auth.mode = "bearer_static"`.
Each directly opted-in caller model must support chat; provider compatibility
defaults and receivers require at least one chat-capable model. Settings are
validated even on disabled providers. `deferred_receiver` remains
**provider-only** and additive: eligible models still accept ordinary requests.
It does not force ordinary calls into deferral. A receiver cannot coexist with
any caller model setting or provider caller default on the same provider, and
neither role can combine with `forward_authorization`.

These settings are **static-config-only**. Managed provider/credential writes
reject either declaration, including nested model declarations and empty/null
or case-variant fields, before commit; managed providers cannot inherit an
opted-in base. There are no new
interactive or non-interactive CLI creation flags or web form fields. Existing
CLI edits preserve the blocks and supported `env()` spelling.

### Executor Policy

Defaults below apply when `deferred {}` is declared. Durations are Go duration
strings; byte sizes and counts are integers. Ranges are inclusive.

| `deferred` attribute   | Default               | Range / rule                                                         |
| ---------------------- | --------------------- | -------------------------------------------------------------------- |
| `max_jobs`             | `64`                  | 1–4096; retained jobs and outstanding finalization ownership         |
| `max_running`          | `8`                   | 1–256, at most `max_jobs`; preparation reserves a slot               |
| `max_admissions`       | `4`                   | 1–64 concurrent submit readers/preparations                          |
| `max_entries`          | `256`                 | `max_jobs`–65536; dedup records, including rejections and tombstones |
| `max_memory_bytes`     | `268435456` (256 MiB) | 16 MiB–4 GiB; feature-owned reservations, not total process RSS      |
| `max_request_bytes`    | `1048576` (1 MiB)     | 1 KiB–8 MiB decoded inference input, before base64 expansion         |
| `max_result_bytes`     | `8388608` (8 MiB)     | 1 KiB–32 MiB retained output / buffered upstream body ceiling        |
| `max_work_bytes`       | `67108864` (64 MiB)   | 4–256 MiB temporary work reservation per job                         |
| `per_owner_jobs`       | `8`                   | 1–`max_jobs`                                                         |
| `per_owner_running`    | `2`                   | 1–`max_running`                                                      |
| `max_control_inflight` | `16`                  | 4–128; two slots reserved for DELETE                                 |
| `execution_timeout`    | `"10m"`               | 1s–1h, starting at commit                                            |
| `retention`            | `"2m"`                | 10s–1h, starting at terminal sealing; reads do not renew it          |
| `control_timeout`      | `"5s"`                | 100ms–30s, finite control read/write deadline                        |
| `finalization_timeout` | `"5s"`                | 100ms–30s, completion deadline including queue wait                  |

Validation requires enough memory for fixed metadata/control allowances, submit
decoding scratch, and at least one maximum input, output and work reservation.
Concurrency settings are upper bounds: memory pressure may admit fewer jobs.
There is no inference execution queue.

### Caller Policy

The caller selects transport for the **resolved model** on direct requests and
for each selected alias target. Models sharing a provider share its endpoint and
credential, not necessarily its chat transport.

| Local model `deferred_transport` | Local provider `deferred_transport` | Effective chat transport                        |
| -------------------------------- | ----------------------------------- | ----------------------------------------------- |
| Present, including `{}`          | Present or absent                   | Model block, replacing the whole provider block |
| Absent                           | Present                             | Provider compatibility default                  |
| Absent                           | Absent                              | Ordinary request                                |

An empty model block opts in with all standard caller defaults below. A partial
model block uses those same defaults for every omitted field, **never values
from the provider block**. Omitting a model block is not an opt-out when a
provider default exists.

| `deferred_transport` attribute | Default   | Inclusive range / rule                                       |
| ------------------------------ | --------- | ------------------------------------------------------------ |
| `control_timeout`              | `"5s"`    | 100ms–30s; each complete HTTP control transfer               |
| `max_wait`                     | `"15m"`   | 1s–2h; total wait starts before capability discovery         |
| `poll_interval`                | `"250ms"` | 50ms–5s; minimum empty-poll delay, combined with peer advice |
| `max_control_calls`            | `4096`    | 4–65536; discovery, submission and retrieval calls combined  |
| `max_control_retries`          | `8`       | 0–32 failed-call retries total, not per poll                 |

The effective call timeout is bounded by the caller setting, advertised executor
setting and remaining `max_wait`. One separate, deadline-bound best-effort DELETE
is outside the retrieval call/retry budgets. The caller uses its configured
`api_key` or `api_key_ref` to authenticate to the executor, not the end client's
token.

### Compatibility Defaults And Migration

Existing provider-level caller blocks remain supported as **local compatibility
defaults**; they are never silently ignored. This compatibility example can be
appended to `peer-model-caller.hcl` below:

```hcl title="peer-compatibility-default.hcl"
provider "openai-compatible" "legacy" {
  base_url = "https://executor.example/v1"
  api_key  = env("AIPROXY_PEER_TOKEN")
  deferred_transport {
    control_timeout     = "20s"
    max_wait            = "1h"
    poll_interval       = "1s"
    max_control_calls   = 2048
    max_control_retries = 20
  }

  model "model-1" {
    upstream_name = "b/model-1"
  }
  model "model-2" {
    upstream_name = "b/model-2"
    deferred_transport {}
  }
  model "model-3" {
    upstream_name = "b/model-2"
    deferred_transport {
      max_wait = "20m"
    }
  }
}
```

Here all three chat models defer: `model-1` uses the provider values, `model-2`
uses all standard defaults, and `model-3` uses `20m` plus standard defaults for
the other four fields. Add their `legacy/...` names to the application's
`allowed_models` if exposing this compatibility example. There is no
`enabled = false` or other caller opt-out.
To mix ordinary and deferred models, **remove the provider-wide default** and
move the desired full policy into each intended model block. Copy all fields
whose old nonstandard values must survive; partial blocks do not merge.

Unsupported provider types, non-chat-only model opt-ins, labeled/duplicate
blocks, unknown attributes, null declarations, model-level receivers and
out-of-range settings fail validation rather than reverting to ordinary
transport. Correct the declaration; do not rely on a silent fallback.

### Receiver Limits

| `deferred_receiver` attribute | Default                  | Inclusive range / rule                         |
| ----------------------------- | ------------------------ | ---------------------------------------------- |
| `execution_timeout`           | Root `execution_timeout` | 1s–root value; may narrow, never increase it   |
| `max_result_bytes`            | Root `max_result_bytes`  | 1024–root value; may narrow, never increase it |

### Mixed Models: Full Caller And Executor

These complete configurations demonstrate the single-provider case:

```text
client → a/model-1 → b/model-1: ordinary chat
client → a/model-2 → b/model-2: deferred chat
```

Set `AIPROXY_CLIENT_TOKEN`, `AIPROXY_PEER_TOKEN` and `UPSTREAM_API_KEY` to distinct
nonempty secrets and replace the `.example` hosts. The HTTPS executor address
assumes a TLS edge forwarding to its HTTP listener. The caller needs no root
`deferred` block.

```hcl title="peer-model-caller.hcl"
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
  client "application" {
    token          = env("AIPROXY_CLIENT_TOKEN")
    allowed_models = ["a/model-1", "a/model-2"]
  }
}

provider "openai-compatible" "a" {
  base_url = "https://executor.example/v1"
  api_key  = env("AIPROXY_PEER_TOKEN")

  model "model-1" {
    upstream_name = "b/model-1"
  }
  model "model-2" {
    upstream_name = "b/model-2"
    deferred_transport {
      max_wait      = "20m"
      poll_interval = "500ms"
    }
  }
}
```

```hcl title="peer-model-executor.hcl"
listener "http" "public" {
  address = ":8081"
  timeouts {
    read_header = "10s"
    idle        = "60s"
    write       = "0s"
  }
}

upstream_header_timeout = "10m"

auth "main" {
  mode = "bearer_static"
  client "peer-caller" {
    token          = env("AIPROXY_PEER_TOKEN")
    tenant         = "peer"
    allowed_models = ["b/model-1", "b/model-2"]
  }
}

deferred {}

provider "openai-compatible" "b" {
  base_url = "https://upstream.example/v1"
  api_key  = env("UPSTREAM_API_KEY")
  deferred_receiver {}

  model "model-1" {
    upstream_name = "upstream-model-1"
  }
  model "model-2" {
    upstream_name = "upstream-model-2"
  }
}
```

Both models belong to the **same receiver provider**. Its receiver block permits
private admission for either chat model but does not change ordinary
`POST /v1/chat/completions` calls into jobs. Only the caller's `model-2` chat
requests use capability discovery, submit and finite reads. Responses and
embeddings on either model use ordinary routes and normal capability checks.

### Local Static Derivative Overlays

Append this exact-tested snippet to `peer-model-caller.hcl`. The local credential
is required even when reusing the same peer token (and thus executor owner):

```hcl title="peer-model-derived.hcl"
provider "openai-compatible" "derived" {
  extends = "a"
  api_key = env("AIPROXY_PEER_TOKEN")
  model "model-2" {
    deferred_transport {}
  }
}

provider "openai-compatible" "ordinary-derived" {
  extends = "a"
  api_key = env("AIPROXY_PEER_TOKEN")
}
```

`derived/model-2` inherits its model definition but uses standard caller defaults,
not the base's `20m` / `500ms`. `derived/model-1` is ordinary. Both models on
`ordinary-derived` are ordinary because base caller opt-ins are not inherited.
To expose these derivative names to the application, add them to its
`allowed_models`. Overlays must name an existing inherited model and contain only
`deferred_transport`; change model definitions on the concrete base, not here.

### Full Caller Configuration

Copy the following into `peer-caller.hcl`. Set each referenced environment
variable to a nonempty secret, and replace the reserved `.example` hosts for
deployment. The executor example below uses the same `AIPROXY_PEER_TOKEN`;
application and metrics credentials are separate. The HTTPS executor address
assumes a TLS edge forwarding to its HTTP listener.

```hcl title="peer-caller.hcl"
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
  client "application" {
    token          = env("AIPROXY_CLIENT_TOKEN")
    allowed_models = ["peer/chat"]
  }
}

logging {
  level      = "info"
  access_log = true
}

metrics {
  token = env("AIPROXY_CALLER_METRICS_TOKEN")
}

provider "openai-compatible" "peer" {
  base_url = "https://executor.example/v1"
  api_key  = env("AIPROXY_PEER_TOKEN")

  model "chat" {
    upstream_name = "alias/peer_chat"
    capabilities  = ["chat", "responses"]
    deferred_transport {
      control_timeout     = "5s"
      max_wait            = "15m"
      poll_interval       = "250ms"
      max_control_calls   = 4096
      max_control_retries = 8
    }
  }
}
```

`peer/chat` chat requests use deferred transport. Responses requests to the same
model still use the executor's ordinary `/v1/responses` route; they are not
background jobs.

### Full Executor Configuration

Copy this into `peer-executor.hcl`. The upstream credentials are distinct from
the peer credential. The secondary provider demonstrates the required **local**
derivative receiver opt-in; this alias advertises **5m / 4 MiB**, not the larger
root limits.

```hcl title="peer-executor.hcl"
listener "http" "public" {
  address = ":8081"
  timeouts {
    read_header = "10s"
    idle        = "60s"
    write       = "0s"
  }
}

upstream_header_timeout = "10m"

auth "main" {
  mode = "bearer_static"
  client "peer-caller" {
    token          = env("AIPROXY_PEER_TOKEN")
    tenant         = "peer"
    allowed_models = ["alias/peer_chat"]
  }
}

logging {
  level      = "info"
  access_log = true
}

metrics {
  token = env("AIPROXY_EXECUTOR_METRICS_TOKEN")
}

deferred {
  max_jobs             = 64
  max_running          = 8
  max_admissions       = 4
  max_entries          = 256
  max_memory_bytes     = 268435456
  max_request_bytes    = 1048576
  max_result_bytes     = 8388608
  max_work_bytes       = 67108864
  per_owner_jobs       = 8
  per_owner_running    = 2
  max_control_inflight = 16
  execution_timeout    = "10m"
  retention            = "2m"
  control_timeout      = "5s"
  finalization_timeout = "5s"
}

provider "openai-compatible" "primary" {
  base_url = "https://upstream.example/v1"
  api_key  = env("UPSTREAM_API_KEY")
  deferred_receiver {}

  model "chat" {
    upstream_name = "chat-model"
    capabilities  = ["chat", "responses"]
  }
}

provider "openai-compatible" "secondary" {
  extends = "primary"
  api_key = env("SECONDARY_UPSTREAM_API_KEY")
  deferred_receiver {
    execution_timeout = "5m"
    max_result_bytes  = 4194304
  }
}

alias "peer_chat" {
  algorithm = "round_robin"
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

With the environment variables set, validate each full file without dialing a peer
or upstream:

```sh
aiproxy validate --config peer-caller.hcl
aiproxy validate --config peer-executor.hcl
aiproxy validate --config peer-model-caller.hcl
aiproxy validate --config peer-model-executor.hcl
```

The repository's `go test ./internal/config -run DocumentedDeferred -count=1`
loads both exact full pairs and the appended compatibility/derivative snippets
with non-secret fixture values and checks HCL/JSON conversion, file and inline/env
loading. See the [wire API](api-reference.md#peer-deferred-transport-v1)
and [deployment, deadlines and diagnostics](operations.md#peer-deferred-transport-v1)
before enabling traffic.

## Upstream TLS ClientHello

`tls_client_hello` is an optional **provider-only** selector for upstream HTTPS.
There is no root default or bypass setting. Values are strict, case-sensitive
strings; empty, null, wrong-type, wrong-case and unknown selections fail validation.

| Selection                 | Effective behavior                                                 |
| ------------------------- | ------------------------------------------------------------------ |
| Omitted or `native`       | Standard Go 1.27 TLS (the default)                                 |
| `chrome` or `chrome-133`  | Bundled Chrome 133; canonical selector `chrome-133`                |
| `safari` or `safari-16.0` | Bundled Safari 16.0; canonical selector `safari-16.0`              |
| `custom`                  | Supplied static JSON recipe; requires `tls_client_hello_spec_file` |

Browser presets come from pinned uTLS **v1.8.2**. Aliases are frozen bundled
mappings, not live/latest browser downloads. Firefox, Bun, generic BoringSSL/iOS,
randomized, draft and PSK selectors are not supported. `custom` never detects Bun.

```hcl
provider "openai-compatible" "profiled" {
  base_url         = "https://api.example.test/v1"
  api_key          = env("UPSTREAM_API_KEY")
  tls_client_hello = "chrome-133"

  model "example-model" {}
}
```

The effective profile applies to HTTPS inference, each alias target, provider health
probes and CLI upstream model discovery. Plain-HTTP requests perform no upstream TLS;
an absolute HTTPS health URL still uses the profile even when `base_url` is HTTP.
Static derived providers inherit both TLS attributes/profile with the base endpoint
and reject all local declarations. Disabled profiles are validated too.

Profiles change **ClientHello only**, not HTTP headers, HTTP/2 settings, the TCP stack,
inbound listener transport or `user_agent`. Certificate and hostname verification
remain enabled. Bundled compatibility advertisements do not enable weak negotiation:
non-native connections require TLS 1.2/1.3 with strong ECDHE/AEAD or TLS 1.3 AEAD,
reject SHA-1/weak server selections, and never rewrite, fall back or cycle profiles.
Resumed/PSK handshakes, renegotiation and selected ALPS (even empty settings) are
unsupported. A ClientHello match does not guarantee provider, WAF or bot acceptance.

### Custom Specification Files

`custom` requires a nonempty `tls_client_hello_spec_file`. Declaring that attribute
with any non-custom selector is invalid **even when the file value is empty**.
Custom recipes are file-based only; inline recipe fields/uploads are unsupported.

```hcl
provider "openai-compatible" "custom-profile" {
  base_url                  = "https://api.example.test/v1"
  api_key                   = env("UPSTREAM_API_KEY")
  tls_client_hello           = "custom"
  tls_client_hello_spec_file = "tls/custom-clienthello.json"

  model "example-model" {}
}
```

If the config is `config/config.hcl`, create `config/tls/custom-clienthello.json`.
Relative paths resolve against the config file's absolute **lexical directory**,
not the shell cwd. Inline `AIPROXY_CONFIG` or source-less loading requires an
absolute host-local reference. References are at most 4096 UTF-8 bytes without
control characters/NUL. Regular-file symlinks are allowed; directories, devices
and FIFOs are rejected. There is no tilde, shell or URL expansion, and recipe JSON
does not expand `env()`; config-level `env()` inlining remains available.

Recipes are read, strictly validated and cached immutably during candidate
configuration validation. Requests and runtime validators never reopen files;
each connection gets fresh mutable extension objects, randomness, session bytes
and real key shares, with SNI from the actual upstream hostname. Replacing a file
alone does not change a running server. Successful `SIGHUP` reload picks up new
contents; a failed reload preserves old cached bytes, even at the same path.
In-place CLI edits preserve reference and `env()` spelling. HCL/JSON conversion
emits resolved absolute references without copying recipes: this preserves
host-local usability, not portability across machines or container mounts.

The following **illustrative**, unmeasured recipe is a minimal TLS 1.2/1.3 example,
not a Chrome or Bun fingerprint. Save it at the path above. Capture metadata is
separate and must not be added to this object.

```json
{
  "cipher_suites": ["TLS_AES_128_GCM_SHA256", "TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256"],
  "compression_methods": ["NULL"],
  "extensions": [
    { "name": "server_name" },
    { "name": "supported_groups", "named_group_list": ["x25519", "secp256r1"] },
    { "name": "signature_algorithms", "supported_signature_algorithms": ["rsa_pss_rsae_sha256"] },
    { "name": "application_layer_protocol_negotiation", "protocol_name_list": ["h2", "http/1.1"] },
    { "name": "supported_versions", "versions": ["TLS 1.3", "TLS 1.2"] },
    { "name": "key_share", "client_shares": [{ "group": "x25519" }] }
  ],
  "min_vers": 771,
  "max_vers": 772
}
```

This stable v1 subset uses native-shaped uTLS JSON, **not** ordinary Go struct
marshaling. Files contain one valid UTF-8 object, at most **64 KiB**, depth **8**
and **4096 tokens**. Duplicate keys, unknown fields, null required collections,
trailing data and contradictory settings are rejected. Array order is significant.

| Field                  | Accepted v1 contents                                                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cipher_suites`        | 1–64 unique ordered names from the list below; at most one `GREASE`; require a safe usable suite for every enabled version                        |
| `compression_methods`  | Exactly `["NULL"]`                                                                                                                                |
| `extensions`           | 1–32 ordered extension objects; unique names except up to two `GREASE` entries; require `server_name`, `supported_groups`, `signature_algorithms` |
| `min_vers`, `max_vers` | Optional numeric bounds `771` (TLS 1.2) or `772` (TLS 1.3), matching `supported_versions`; without that extension, only TLS 1.2                   |

Safe suite names are:

```text
TLS_AES_128_GCM_SHA256
TLS_AES_256_GCM_SHA384
TLS_CHACHA20_POLY1305_SHA256
TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256
TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256
TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384
TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384
TLS_ECDHE_ECDSA_WITH_CHACHA20_POLY1305_SHA256
TLS_ECDHE_RSA_WITH_CHACHA20_POLY1305_SHA256
```

`GREASE` and these eight legacy names are accepted as **advertisements only**;
they cannot satisfy the safe-suite requirement or be negotiated:

```text
TLS_ECDHE_ECDSA_WITH_AES_128_CBC_SHA
TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA
TLS_ECDHE_ECDSA_WITH_AES_256_CBC_SHA
TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA
TLS_RSA_WITH_AES_128_GCM_SHA256
TLS_RSA_WITH_AES_256_GCM_SHA384
TLS_RSA_WITH_AES_128_CBC_SHA
TLS_RSA_WITH_AES_256_CBC_SHA
```

Extension payloads are restricted as follows; no other payload fields are accepted:

| Extension `name`                                                                                                                            | Payload                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GREASE`, `server_name`, `extended_master_secret`, `renegotiation_info`, `session_ticket`, `status_request`, `signed_certificate_timestamp` | `name` only; SNI is generated, tickets are empty first-flight advertisements                                                                                                     |
| `supported_groups`                                                                                                                          | `named_group_list`: 1–16 unique entries from `X25519MLKEM768`, `x25519`, `secp256r1`, `secp384r1`, `secp521r1`, `GREASE`; require a real group and a classical group for TLS 1.2 |
| `ec_point_formats`                                                                                                                          | `ec_point_format_list`: exactly `["uncompressed"]`                                                                                                                               |
| `signature_algorithms`                                                                                                                      | `supported_signature_algorithms`: 1–32 unique names listed below; require a usable modern signature compatible with the enabled suites/versions                                  |
| `application_layer_protocol_negotiation`                                                                                                    | `protocol_name_list`: `["http/1.1"]` or `h2` plus `http/1.1` in either order; no empty, duplicate, unknown or h2-only list; the extension may be absent                          |
| `supported_versions`                                                                                                                        | `versions`: 1–3 unique entries from `TLS 1.2`, `TLS 1.3`, `GREASE`, with at least one real version                                                                               |
| `key_share`                                                                                                                                 | `client_shares`: 1–3 unique shares in `supported_groups` order; at most one real classical share, with `x25519` fallback required for `X25519MLKEM768`; required for TLS 1.3     |
| `psk_key_exchange_modes`                                                                                                                    | `ke_modes`: exactly `["psk_dhe_ke"]`, TLS 1.3 only; no imported PSK identities or sessions                                                                                       |
| `padding`                                                                                                                                   | `len`: integer 0–4096; zero means BoringPaddingStyle rather than a fixed padding count                                                                                           |

Each share is `{ "group": "<allowed-group>" }`: omit `key_exchange` for every
real group. GREASE may use dummy `"key_exchange": [0]` only. The private
`X25519MLKEM768` JSON symbol adapter generates fresh keys without changing uTLS
dictionaries. MLKEM-only and multiple distinct classical shares are unsupported.

Modern signature names are `ecdsa_secp256r1_sha256`, `ecdsa_secp384r1_sha384`,
`ecdsa_secp521r1_sha512`, `rsa_pss_rsae_sha256`, `rsa_pss_rsae_sha384`,
`rsa_pss_rsae_sha512`, `rsa_pkcs1_sha256`, `rsa_pkcs1_sha384`, `rsa_pkcs1_sha512`
and `ed25519`. RSA-PKCS1 signature selection is TLS 1.2 only. `rsa_pkcs1_sha1` and `ecdsa_sha1`
may be advertised but are rejected if selected. DSA, SHA-224, Ed448 and unknown
schemes are unsupported.

A synthetic-SNI dry run must fit a **16 KiB** ClientHello; its generated crypto is
discarded. Custom raw/generic extensions, ECH, ALPS, certificate compression, NPN,
QUIC, cookies, delegated credentials, early data and resumption-specific fields
are rejected, not approximated. Empty ticket/PSK-mode advertisements do not enable
resumption. Bundled profiles may advertise compatibility fields outside the custom
subset; selected ALPS remains explicitly unsupported.

Database/API/web UI providers allow **built-ins only**, including effective
inheritance. They reject custom/file/inline data before commit for all admin roles;
a managed derivative cannot extend a static custom base. Views expose only
selector/effective/inherited/static-only metadata, never recipe paths/content.
See the [admin contract](api-reference.md#provider-tls-clienthello-settings) and
[capture, deployment and proxy limits](operations.md#local-bun-clienthello-capture)
for the measured Bun fixture and supported transport paths.

## Upstream User-Agent

Every upstream request sends `User-Agent: aiproxy/<version>` unless overridden. You can set a default for all providers at the root, override it per provider with `user_agent`, or forward the inbound caller `User-Agent` with `forward_user_agent`:

```hcl
user_agent = "my-proxy/1.0"

provider "openai" "openai" {
  user_agent = "openai-specific/2.0"
}

provider "openai" "passthrough" {
  forward_user_agent = true
}
```

Precedence is provider `user_agent`, then root `user_agent`, then the `aiproxy/<version>` default. `forward_user_agent` applies when a provider has no explicit `user_agent` of its own and is effective when set at either the provider or root level; there is no per-provider opt-out when the root enables it, so set the flag per provider instead in that case. Forwarded values must be non-empty, at most 256 characters, and printable ASCII, otherwise the default is sent. The inbound caller `User-Agent` is never forwarded unless forwarding is enabled. Root and provider user-agent changes apply on a successful `SIGHUP` reload.

## Models

Literal models are defined by nested `model` blocks. Eligible static providers
may instead or additionally declare [model-ID passthrough rules](#model-id-passthrough).

```hcl
model "gpt-4.1" {
  display_name = "GPT-4.1"
  upstream_name = "gpt-4.1"
  capabilities  = ["chat", "responses"]
}
```

- The block label is the proxy-visible model name
- `display_name` is optional metadata
- `upstream_name` lets the upstream identifier differ from the public name
- `protocol` is required on `opencode-zen` and `opencode-go` models (`chat`,
  `responses`, `messages`, or `gemini`; `gemini` is Zen-only) and rejected on
  other provider types
- `capabilities` narrows the operations exposed through the proxy
- `upstream_headers` can set [fixed headers](#fixed-upstream-headers) on a static model
- `deferred_transport` opts a static `openai-compatible` chat model into
  [peer caller transport](#caller-policy); `deferred_receiver` is provider-only

Use `upstream_name` when you want a cleaner or more stable public model name than the exact upstream identifier.

Supported capability values:

- `chat`
- `responses`
- `messages`
- `embeddings`
- `images`
- `audio_transcriptions`
- `audio_speech`

Omitted `capabilities` default to the provider-type defaults, except on
OpenCode providers where the default is protocol-aware (`chat` serves `chat`,
`responses` serves `responses`, `messages` serves `chat`, `responses` and
`messages`, `gemini` serves `chat` and `responses`).

## Model-ID Passthrough

To let clients address upstream IDs they already know, add named
`model_passthrough` blocks to a concrete static provider of a type listed
below. Static HCL and JSON (including inline config) support the same rules.
A provider may have rules with or without literal models. Rules are validated
even on disabled providers, but only enabled providers can serve them.
Managed and derived providers cannot declare or inherit rules.

- Rule labels are unique within a provider and use the provider name grammar
  (`[a-z0-9][a-z0-9._-]*`). A provider can declare at most 32 rules.
- `match` is a nonempty [Go regular expression](https://pkg.go.dev/regexp)
  of at most 512 bytes. It must match the **entire** suffix after the first
  `/`, even without `^` and `$`. Use `.*` for a regex wildcard; a bare `*` is
  invalid. `^.+$` intentionally matches every valid suffix. There is no glob
  syntax or capture-based rewriting.
- The suffix is at most 256 bytes. Body-based rules keep the existing grammar
  of one or more `/`-separated `[a-z0-9][a-z0-9._-]*` segments. Gemini-style
  path rules (`gemini` providers and Zen rules with `protocol = "gemini"`)
  require one bare segment, not `models/<id>` or a full resource name. The
  proxy does not trim, lowercase, URL-decode or remove prefixes from IDs.
  A broad regex cannot allow characters or path components outside this
  grammar. For IDs with unsupported syntax, use a literal `upstream_name`
  where the adapter supports the ID.
- `protocol` is required on each OpenCode rule and fixes its upstream
  protocol. Other provider types must omit it; even an empty or `null`
  declaration is invalid.
- `capabilities` is required and has no rule defaults. List a nonempty subset
  of distinct capabilities from the applicable row:

| Provider type                                         | Rule `protocol` | Allowed `capabilities`                                                              | Where the ID goes           |
| ----------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------- | --------------------------- |
| `openai`, `openai-compatible`, `zenmux`, `openrouter` | Omit            | `chat`, `responses`, `embeddings`, `images`, `audio_transcriptions`, `audio_speech` | JSON or multipart `model`   |
| `anthropic`                                           | Omit            | `chat`, `responses`, `messages`                                                     | Messages `model`            |
| `github-copilot`                                      | Omit            | `chat`                                                                              | Chat `model`                |
| `opencode-zen`, `opencode-go`                         | `chat`          | `chat`                                                                              | Chat `model`                |
| `opencode-zen`, `opencode-go`                         | `responses`     | `responses`                                                                         | Responses `model`           |
| `opencode-zen`, `opencode-go`                         | `messages`      | `chat`, `responses`, `messages`                                                     | Messages `model`            |
| `gemini`                                              | Omit            | `chat`, `responses`, `embeddings`                                                   | One Gemini path segment     |
| `opencode-zen` only                                   | `gemini`        | `chat`, `responses`                                                                 | One Zen Gemini path segment |

The existing adapter still sets the request format, translation limits,
destination and credential policy. Rules add no operations. Path-based rules
allow `base_url` path prefixes but reject query or fragment delimiters, even
an empty `?` or `#`. A static Copilot rule uses the existing loaded
`credential_ref`; it adds no login or refresh behavior.
[Copilot verification is mock-only](operations.md#mock-only-copilot-verification).

Each static bearer needs a named `<provider>/<rule>` entry in
`allowed_model_passthroughs`, even if its separate literal `allowed_models`
is omitted or empty. Adding a rule label or an upstream ID to `allowed_models`
does not grant rule access, and rule grants cannot override literal denials.
Grants must reference declared rules; a grant to a disabled provider is valid
but cannot activate it. Database keys, including System keys, cannot use
rules. On a file-only `auth.mode = "none"` instance, declaring a rule opts
anonymous clients into it.

Rules are direct-only: they do not create model cards, perform discovery,
register alias targets or enable peer deferred transport. Usage is
[grouped by rule and unpriced](api-reference.md#usage-and-scope).

### OpenAI-compatible example

Replace the example `base_url` and set `ROUTER_API_KEY` and `CHAT_APP_TOKEN`
before loading either configuration:

```hcl title="model-id-passthrough.hcl"
listener "http" "public" {
  address = "127.0.0.1:8080"
}

provider "openai-compatible" "router" {
  base_url = "https://router.example/v1"
  api_key  = env("ROUTER_API_KEY")

  model "qwen/qwen3-32b" {
    upstream_name = "pinned-chat"
    capabilities  = ["chat"]
  }

  model_passthrough "qwen3-chat" {
    match        = "^qwen/qwen3-[0-9]+b(-[a-z0-9-]+)?$"
    capabilities = ["chat"]
  }

  model_passthrough "embeddings" {
    match        = "^openai/text-embedding-3-[a-z0-9-]+$"
    capabilities = ["embeddings"]
  }
}

auth "main" {
  mode = "bearer_static"
  client "chat-app" {
    token                      = env("CHAT_APP_TOKEN")
    allowed_models             = ["router/qwen/qwen3-32b"]
    allowed_model_passthroughs = ["router/qwen3-chat"]
  }
}
```

The equivalent JSON config uses rule labels as object keys and leaves `env()`
calls bare for aiproxy's environment substitution:

```json title="model-id-passthrough.json"
{
  "listener": {
    "http": { "public": { "address": "127.0.0.1:8080" } }
  },
  "provider": {
    "openai-compatible": {
      "router": {
        "base_url": "https://router.example/v1",
        "api_key": env("ROUTER_API_KEY"),
        "model": {
          "qwen/qwen3-32b": {
            "upstream_name": "pinned-chat",
            "capabilities": ["chat"]
          }
        },
        "model_passthrough": {
          "qwen3-chat": {
            "match": "^qwen/qwen3-[0-9]+b(-[a-z0-9-]+)?$",
            "capabilities": ["chat"]
          },
          "embeddings": {
            "match": "^openai/text-embedding-3-[a-z0-9-]+$",
            "capabilities": ["embeddings"]
          }
        }
      }
    }
  },
  "auth": {
    "main": {
      "mode": "bearer_static",
      "client": {
        "chat-app": {
          "token": env("CHAT_APP_TOKEN"),
          "allowed_models": ["router/qwen/qwen3-32b"],
          "allowed_model_passthroughs": ["router/qwen3-chat"]
        }
      }
    }
  }
}
```

`router/qwen/qwen3-32b` is a literal hit and sends `pinned-chat`.
`router/qwen/qwen3-72b` has no literal and sends `qwen/qwen3-72b`; the upstream
decides whether it serves that ID. `router/qwen3-chat` is a grant reference, not
a model registration. The embeddings rule uses the same upstream but needs a
separate grant. Families that share a policy can use alternation in a single
rule rather than create overlapping rules.

### OpenCode and Gemini example

Set `OPENCODE_ZEN_API_KEY`, `GEMINI_API_KEY`, and `CHAT_APP_TOKEN`. Both
providers in this example have rules but no literal models.

```hcl title="model-id-passthrough-protocols.hcl"
listener "http" "public" {
  address = "127.0.0.1:8080"
}

provider "opencode-zen" "zen" {
  api_key = env("OPENCODE_ZEN_API_KEY")

  model_passthrough "claude-family" {
    match        = "^claude-(haiku|sonnet|opus)-[a-z0-9._-]+$"
    protocol     = "messages"
    capabilities = ["chat", "responses", "messages"]
  }

  model_passthrough "gemini-family" {
    match        = "^gemini-[0-9][a-z0-9._-]+$"
    protocol     = "gemini"
    capabilities = ["chat", "responses"]
  }
}

provider "gemini" "google" {
  api_key = env("GEMINI_API_KEY")

  model_passthrough "embeddings" {
    match        = "^gemini-embedding-[a-z0-9._-]+$"
    capabilities = ["embeddings"]
  }
}

auth "main" {
  mode = "bearer_static"
  client "chat-app" {
    token                      = env("CHAT_APP_TOKEN")
    allowed_model_passthroughs = ["zen/claude-family", "google/embeddings"]
  }
}
```

```json title="model-id-passthrough-protocols.json"
{
  "listener": {
    "http": { "public": { "address": "127.0.0.1:8080" } }
  },
  "provider": {
    "opencode-zen": {
      "zen": {
        "api_key": env("OPENCODE_ZEN_API_KEY"),
        "model_passthrough": {
          "claude-family": {
            "match": "^claude-(haiku|sonnet|opus)-[a-z0-9._-]+$",
            "protocol": "messages",
            "capabilities": ["chat", "responses", "messages"]
          },
          "gemini-family": {
            "match": "^gemini-[0-9][a-z0-9._-]+$",
            "protocol": "gemini",
            "capabilities": ["chat", "responses"]
          }
        }
      }
    },
    "gemini": {
      "google": {
        "api_key": env("GEMINI_API_KEY"),
        "model_passthrough": {
          "embeddings": {
            "match": "^gemini-embedding-[a-z0-9._-]+$",
            "capabilities": ["embeddings"]
          }
        }
      }
    }
  },
  "auth": {
    "main": {
      "mode": "bearer_static",
      "client": {
        "chat-app": {
          "token": env("CHAT_APP_TOKEN"),
          "allowed_model_passthroughs": ["zen/claude-family", "google/embeddings"]
        }
      }
    }
  }
}
```

The `chat-app` bearer can request `zen/claude-sonnet-4-6` on the rule's three
operations. All three use Zen's Messages protocol, translating chat and
Responses as usual. `zen/gemini-2.5-flash` matches a different Zen rule, but
the bearer has no grant for it. For `/v1/embeddings`, use
`google/gemini-embedding-001`, not `google/models/gemini-embedding-001`.
Gemini puts the bare ID in its embeddings path; for a batch, the adapter also
sets every generated `requests[].model` to `models/gemini-embedding-001`.
These names illustrate routing; availability depends on the upstream and
its credential.

See [routing and miss behavior](providers-and-routing.md#direct-routing) and
[safe rollout](operations.md#updating-model-id-passthrough).

## Secrets And Environment Variables

Use `env("VAR")` anywhere a string is allowed. Values are inlined before HCL parsing.

That makes it suitable for API keys, bearer tokens, URLs, and other deployment-specific values.

Set `$AIPROXY_CONFIG` to inline the whole HCL document and skip the config file:

```sh
export AIPROXY_CONFIG='listener "http" "public" { address = ":8080" }
auth "main" { mode = "none" }
provider "openai" "openai" {
  api_key = env("OPENAI_API_KEY")
  model "gpt-4o-mini" {}
}'
aiproxy validate
aiproxy serve
```

An explicit `--config` overrides `$AIPROXY_CONFIG`. `serve -d` and the
`configure`/`login` file workflows require a file. `SIGHUP` re-reads
`$AIPROXY_CONFIG` when the server was started from it.

HCL blocks must be separated by newlines, so a multi-block document collapsed
to a single line (for example by a single-line input field) is rejected. When
newlines cannot survive the transport, use the JSON form instead: it is fully
single-line safe. Block labels become nested objects, repeatable label-less
blocks (such as `target`) accept a single object or an array, and `env("VAR")`
is written bare as the value:

```sh
export AIPROXY_CONFIG='{"listener":{"http":{"public":{"address":":8080"}}},"auth":{"main":{"mode":"none"}},"provider":{"openai":{"openai":{"api_key":env("OPENAI_API_KEY"),"model":{"gpt-4o-mini":{}}}}}}'
aiproxy validate
aiproxy serve
```

Convert an existing config between the two forms with `aiproxy convert`.
The direction is detected automatically, the source defaults to the usual
config context (`--config`, otherwise `$AIPROXY_CONFIG`, otherwise the default
path), and the target defaults to a file in the current working directory.
`env("VAR")` calls are resolved at conversion time, so the referenced
variables must be set, and the output is validated before writing:

```sh
aiproxy convert ./config.json --config /etc/aiproxy/config.hcl
aiproxy convert --compact - --config /etc/aiproxy/config.hcl
```

Conversion materializes environment values, including secrets such as fixed
upstream header values, in the output. This also applies to stdout (`-`). On
Linux and macOS, file output is staged in the destination
directory and published atomically with exact `0600` permissions. Without
`--force`, publication refuses an existing destination even if another process
creates it during conversion. `--force` atomically replaces an existing regular
file and resets its permissions to `0600`. Symlinks (live or dangling) and
non-regular destinations are rejected. Missing parent directories are created
with mode `0700` (subject to umask).

Failed validation, staging, or publication leaves any old destination intact.
Non-force publication requires filesystem hard-link support and fails if it is
unavailable. A failure after publication (temporary-file cleanup, directory
sync, or writing the confirmation) can leave the complete new file in place;
stdout write failures also return an error.

Windows file conversion is unsupported and fails before creating files or
directories, because this writer cannot guarantee owner-only permissions and
atomic replacement there. Stdout conversion still works; save its output through
a suitably secured external tool.

For local runs, if your config depends on variables in `.env`, load them first:

```sh
set -a; . ./.env; set +a
```

## `api_key_ref`

When a provider uses `api_key_ref`, `aiproxy` reads the secret from a JSON file:

```json
{
  "openai": "sk-...",
  "localai": "secret"
}
```

The default path is:

- `$XDG_CONFIG_HOME/aiproxy/keys.json`
- or `~/.config/aiproxy/keys.json` when `XDG_CONFIG_HOME` is unset

You can override the file path per provider:

```hcl
api_key_ref {
  path = "/etc/aiproxy/keys.json"
  key  = "localai"
}
```

Use `api_key_ref` when you want provider secrets stored outside the main HCL file.

### `credential_ref` (GitHub Copilot)

`credential_ref` references a structured sidecar written by `aiproxy login github-copilot`:

```hcl
credential_ref {
  name = "copilot-main"
}
```

The sidecar lives at `<secrets-dir>/copilot-<name>.json` (`0600`). `path` is
optional and defaults to the shared secrets path. `configure provider
--credential/--credential-path` writes this block without OAuth networking or
token display.

## Naming Rules

`aiproxy` keeps public names intentionally strict:

- provider names are lowercase
- alias names are lowercase
- names must not contain spaces
- provider and alias names must not contain `/`
- provider name `alias` is reserved for `alias/<alias-name>` routing
- model names may contain `/` when every slash-separated segment follows the
  same lowercase name rule

These rules keep model parsing simple and unambiguous; direct model resolution
splits on the first `/`, so `<provider-name>/<model-name>` still works when the
model name contains additional slashes.

## Validation Rules

Startup fails on invalid configuration. Important checks include:

- duplicate provider or alias names
- invalid provider types or alias algorithms
- provider or alias names that are not lowercase or contain spaces or `/`
- provider name `alias`
- model names with invalid slash-separated segments
- `openai-compatible` providers missing `base_url`
- malformed provider `base_url` values, and non-loopback `http` base URLs
- empty, wrong-type, wrong-case or unknown TLS selectors, root/local derived TLS
  declarations, any spec-file declaration on non-custom, or missing/unreadable/
  invalid custom recipes; disabled providers are subject to these TLS checks too
- `opencode-zen` or `opencode-go` models missing `protocol`, using an unknown
  protocol, using `gemini` on `opencode-go`, or declaring a capability the
  protocol does not serve; `protocol` on any other provider type
- providers with both `api_key` and `api_key_ref`
- `github-copilot` providers with `api_key`/`api_key_ref`, or `credential_ref`
  on any other provider type; enabled Copilot providers without a resolvable
  sidecar credential
- enabled providers with no resolved credential, including an empty
  `api_key = env("...")`; missing or empty credentials fail validation unless
  `enabled = false` is declared explicitly or the provider type is
  `opencode-zen`
- providers without any literal models or eligible `model_passthrough` rules
- invalid, unsupported, duplicate or oversized model-ID passthrough declarations,
  and grants that do not reference declared static rules
- aliases without any targets (either `target` blocks or the `providers`/`model` shorthand)
- aliases combining `target` blocks with the `providers`/`model` shorthand, or shorthand with only one of `providers`/`model` set
- alias targets that reference unknown providers or models
- a `metrics` block with an empty or missing token
- listener addresses that are URLs instead of TCP `host:port` bind addresses
- a `dashboard` block with `allow_insecure_remote = true`; the dashboard command
  is local-only

## Optional Blocks

### `metrics`

```hcl
metrics {
  token = env("AIPROXY_METRICS_TOKEN")
}
```

When present, `GET /metrics` requires `Authorization: Bearer <token>` with the
configured value. The metrics token is checked independently of API auth
client tokens; API clients cannot scrape `/metrics` with their own credentials.

### `dashboard`

```hcl
dashboard {
  token = env("AIPROXY_DASHBOARD_TOKEN")
}
```

When `token` is omitted, `aiproxy serve` mints a random secret at startup and
persists it to `$XDG_CONFIG_HOME/aiproxy/dashboard.token`; the `dashboard`
command reads that file to authenticate. If a reload drops a previously
declared token, the carried-over secret is published to the file before the
new runtime activates, so tokenless discovery keeps working; a persistence
failure rejects the reload and keeps the old runtime unchanged. The dashboard command is local-only: it
connects over loopback plain HTTP and refuses concrete non-loopback listener
hosts. HTTPS and remote dashboard URLs are not supported by the current
configuration model.

### `web_ui`

```hcl
web_ui {
  enabled = true
}
```

Serves the embedded React dashboard at `GET /` (with client-side
routes such as `/providers` and hashed assets under
`/assets/`). The block is optional and a bare `web_ui {}` enables
it; `enabled = false` keeps the UI closed. The UI never claims API
surfaces (`/v1/*`, `/healthz`, `/readyz`, `/metrics`, `/_internal/*`)
or the reserved `/dashboard` path, and extensionless client-side routes
fall back to the app shell only for browser (`text/html`) navigations,
so API clients keep receiving JSON 404s. This gate is independent of the
`dashboard` block above: the static UI loads without it, but the live
snapshot/logs/payloads/blocks views still call the bearer-gated
`/_internal/dashboard/*` APIs. When `multi_tenancy` is disabled, paste the
dashboard token on the UI's Token page. When it is enabled, the browser uses
the signed-in system administrator's session and ignores any saved dashboard
token. The TUI still uses its dashboard token in either mode. Toggling `web_ui`
applies on `SIGHUP` without restart.

### `ingress_guardrails`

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

Opt-in secret scanning of inbound `POST /v1/chat/completions`,
`POST /v1/responses` and `POST /v1/messages` requests using the embedded Gitleaks rule set. Absent or
`enabled = false` preserves existing behavior. `mode` is `block` (default,
rejects with `400 secret_blocked` / `400 scan_incomplete` and zero upstream
I/O) or `audit` (forwards and records
`aiproxy_guardrail_scans_total{operation,mode,outcome}`). A blocked flagged
request carries `block_id` in the error body. Scanned text is the
JSON-decoded message content, tool arguments (plus one JSON-decoded level),
tool results, responses instructions/input, and messages system/content/tool
payloads; images, audio, embeddings,
attachments, encoded blobs, and response/SSE output are out of scope and
`gitleaks:allow` cannot suppress scans. Bounds are 1024..32MiB text bytes
and 1..16384 strings and default to 65536 text bytes
and 512 strings (zeros select defaults); over-limit or canceled scans are
visible `incomplete` outcomes. While enabled, covered-operation request
bodies are omitted from payload-log entries. Policy changes apply on `SIGHUP`
with atomic rollback on failure.

The nested `quarantine` block is optional and disabled by default. When
enabled, matched snippets (`secret`/`match`/`line`, truncated to
`max_snippet_bytes`, default 512) are kept in process memory (bounded by
`max_entries`, default 128, and `ttl`, default `15m`) so an operator can
triage false positives by `block_id` through the dashboard-gated
`GET /_internal/dashboard/blocks` (metadata only) and
`GET /_internal/dashboard/blocks/<block_id>` (full capture, take-once)
endpoints, or the `4:Blocks` tab in `aiproxy dashboard`. Dashboard token
holders can read live matched secrets while quarantine is on; state is
process-local, lost on restart, and rebuilt empty whenever its config
changes on `SIGHUP`.

Triage decisions outlive quarantine: open a block and press `[a]llow`
(non-secret), `[s]anitize` (replace with `redact_placeholder` upstream), or
`[d]eny` (keep blocking). The decision fans out to every matched secret in
the block via `POST /_internal/dashboard/blocks/<block_id>/decision` and is
stored by SHA-256 fingerprint in `exceptions_file` (default
`$XDG_CONFIG_HOME/aiproxy/guardrail-exceptions.json`, shown by
`aiproxy paths`; fingerprints and actions only, never secret text).
`redact_placeholder` defaults to `REDACTED` and is rejected at startup when
flagged as a secret itself.
