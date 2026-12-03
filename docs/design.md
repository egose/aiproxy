# AI Proxy Design

## Overview

This service is a Go-based proxy for multiple AI providers. It exposes an
OpenAI-compatible HTTP API to clients, selects a configured provider-backed
model or alias target, translates requests when needed, forwards them to the
upstream provider, and returns an OpenAI-compatible response.

The service is delivered as:

- a single Go CLI binary
- a container image exposing the service as a public HTTP API

Foreground `aiproxy serve` is cross-platform across the advertised release
targets. Daemon lifecycle commands (`serve -d`, `status`, `stop`, and
`restart`) are Linux-only because their safety checks depend on Linux process
identity primitives.

Configuration is written in HCL with an Alloy-like two-label block style.

## Provider Authorization Forwarding

`forward_authorization` is a local provider opt-in, never a root default or an
implicitly inherited setting. Only adapters already using upstream
`Authorization` support it; Anthropic, Gemini, and Copilot retain their dedicated
credential contracts. Configuration rejects combining forwarding with stored
credentials, including disabled providers. The adapter validates exactly one
nonblank, bounded, HTTP-valid caller header before request construction and
replaces upstream authorization at the shared execution boundary, preserving
the authentication scheme without fallback. Invalid headers use the existing
invalid-request path, so aliases do not retry or mark providers unhealthy.

Inbound proxy authentication is independent and precedes forwarding. Operators
must trust the upstream with the caller's proxy bearer/JWT token. Background
probes and model discovery never retain or reuse a request credential. Existing
origin-bound redirect enforcement and payload-header redaction also apply to
forwarded credentials. Alias cooldown fingerprints include authorization mode
so reloads do not retain deadlines across mode changes; cooldown and health
remain target/provider-scoped, not per caller credential.

Database providers persist the opt-in with an additive migration. Derived
database providers also select authorization mode locally. Admin updates
preserve omitted flags and credentials and require explicit credential clearing
when enabling forwarding.

## Interactive Dashboard Session Lifetime

The CLI owns signal handling and a single snapshot polling worker. Initial attach
errors return before starting the TUI. After attach, the worker uses a cancelable
session context and one resettable timer; it never launches overlapping snapshot
requests. Transient failures retain the last snapshot and back off from 2 to 30
seconds. Permanent endpoint/auth/config denial suspends automatic retries and gates
new payload/block RPCs until a successful snapshot probe. Credentials are immutable
for the attachment; changed credentials require re-attachment. Explicit Ctrl+R
requests are nonblocking, coalesced, and do not replay pane reads or decisions.

`dashboard.Program.Done()` closes after Bubble Tea returns and terminal cleanup
finishes. `Wait()` is repeatable and returns its result, including initialization
and I/O errors. `Close()` cancels and waits; it is idempotent and safe alongside
refresh/status sends. The CLI cancels and joins its poller on Program completion,
parent cancellation or signal. `RunWithOptions` supplies configured input/output,
a nonblocking `Retry` callback and `SignalsHandled` for callers owning OS signals;
the existing `Run`/`RunWithBlockFetcher` entry points remain available.

The model's `ctx` is the Program-owned child lifetime, canceled on every Program
exit. Every pane command captures that context and derives a ten-second deadline
through `fetchContext`; fetchers must honor it and release response bodies. Optional
parent arguments preserve standalone helper tests, which default to a bounded
background context. New pane commands must pass `m.ctx`, never start an independent
background retry loop, and must not mutate the model from worker goroutines.
`ConnectionStatus` is local session metadata (last successful receipt, reconnect/
denial state, next retry and sanitized guidance), independent of paused snapshot
data and the server clock. Generation/selection rules belong to each pane, and a
denied or canceled mutation is never automatically retried.

## Dashboard Measurement Boundaries

The aggregator keeps global rate counters in a fixed 901-slot second ring, separate
from both the 200-event recent ring and retained billing keys. At snapshot time,
`rates.window_end` is the aggregator clock truncated to a whole second. The one- and
five-minute counters cover `[end-60s,end)` and `[end-300s,end)`. The 15 graph points
are consecutive 60-second intervals, oldest first, covering `[end-900s,end)`.
The ongoing second is admitted but becomes visible only when complete (less than
one second of measurement lag, in addition to polling). Rates divide by the full
60/300 seconds even just after startup. Zero/future event timestamps use admission
clock time; late events count only in their retained second. Older events cannot
overwrite live ring slots. Reading expires idle slots; record and read both remain
bounded independently of traffic volume or identity cardinality. Errors exclude
429, which has its own counter. Tokens are recorded `TotalTokens`, not accumulated
billing tokens. These are completed-request metrics, including unresolved/errors;
they are not upstream attempt or in-flight counters.

`dashrpc.Snapshot` adds optional `rates` and `billing` objects. `billing` contains
`as_of`, `retention_seconds`, `bucket_seconds`, public `usage` and attributed
`upstream` from one locked accounting snapshot. Default billing retention stays at
24 hours with minute buckets: a bucket is retained while its start is at or after
`as_of-24h` (inclusive). This preserves the BOUNDARY billing contract, including
expiry up to almost a minute before an individual event reaches 24 hours.
The legacy `usage` field carries the same public rows; `provider_stats` and legacy
`upstream` remain lifetime counters. The TUI's upstream usage toggle instead groups
retained attributed rows by tenant/client/provider/model/operation/status.
These are explicitly authorized global operator aggregates. Accounting first
partitions retained and lifetime upstream rows by immutable credential/workspace;
`OperatorBillingSnapshot` and `OperatorUpstreamSummaries` deliberately combine
labels for dashboard transport only. Dropping the hidden IDs without combining
both views would leave duplicate-label rows with ambiguous alias-cost joins.
The source storage is unchanged by this detached transformation.

`internal/usagecost` owns billing/TUI estimates at current configured model prices.
Alias attribution must reconcile every count/token field for the exact credential,
workspace, public model, tenant, client, operation and status. No configured-target,
count-weight or
even-split estimate substitutes for missing attribution. Used target price gaps
make the alias estimate unavailable; unused targets do not affect it. A provider
subtotal includes its direct and attributed alias traffic once and is unavailable
if any of its used models lacks the necessary price. A different provider's price
gap does not invalidate a fully attributed, fully priced subtotal. Incomplete alias
attribution conservatively invalidates provider subtotals, since the missing
provider cannot be inferred. Public DB billing filters both views by immutable
credential/workspace before cost calculation. Static tenant reporting is limited
to the matching static/System scope, with tenantless own-static reporting preserved.
Exact attribution matching also preserves empty tenant/client dimensions.

Provider requests/errors/429/tokens are labeled global lifetime, including when a
provider becomes disabled. P95/n is nearest-rank P95 and the provider's positive-
duration sample count among the received recent completions (global cap 200), with
no time window. Idle time does not erase this sample. Global rate/provider metrics
ignore the usage tenant/error filters; usage and its estimates reflect them.
Absent old-RPC rate/billing fields stay unavailable, not zero; the TUI never falls
back to recent events for rates or lifetime upstream totals for retained costs.
Transported measurements are immutable snapshot data; local connection receipt
time and reconnect status remain independent.

## Dashboard Refresh Identity And Pause

Refresh anchors provider and usage top rows, and both selected and top rows for
aliases, payloads and blocks. Provider/alias names, request IDs and block IDs are
stable keys; local usage keys include credential/workspace plus exact
tenant/client/model/operation/status, never
counts or token totals. Anchors resolve against the displayed ordering (including
oldest-first payloads). Missing rows fall back to the old index clamped to the new
list. Viewport bounds and keeping selection visible take precedence over the top
anchor if reordering makes both impossible. Tenant selection retains its name
across snapshots; removal selects all tenants. Explicit local usage filter changes
start at the top. Payload order toggles retain selection; existing log order toggles
re-enable follow, while pinned log sequence IDs survive snapshot arrivals.

Pause is a model-loop data boundary. It freezes snapshot data, health, logs,
measurement windows, uptime/display time, pane lists, details and decision results.
Mutable in-process viewers are detached on pause; transported measurements remain
one immutable received unit. There is at most one pending snapshot, one pending
result for each of the five pane request classes, and one latest tick timestamp.
Paused ticks schedule the next tick but do not refresh pane lists. Snapshot polling
and separately labeled connection receipt/denial/reconnect status remain live.
Resume applies the newest snapshot, then accepted pane lists/details/acknowledgments,
and advances display time to the latest tick in one model update. These independent
RPCs have no server-side cross-endpoint transaction guarantee. Local time never
recomputes transported rates or billing windows.

Cached navigation, order and local usage/log filters work during pause. Remote list
refresh/filter, detail fetch and decision keys require resume; they are not queued.
Opening an unvisited pane while paused starts its list read on resume. Already
in-flight commands can finish into bounded buffers. Closing a detail discards its
buffer, cancels its request and invalidates that session, including acknowledgments;
a consumed take-once block capture is never automatically fetched again or replayed.

`requestSlot` starts cancelable child requests under the Program context, tagging
results with a monotonically advancing generation. The bounded helper deadline
still applies. Filter replacement cancels the old read immediately and starts a new
generation. Only the current generation and matching detail ID/action may apply;
completion advances the generation to reject duplicate results. Workers capture
inputs before launch and never read or mutate model state. Following provider/detail
and Requests/search workflows should reuse `anchoredIndex` and `requestSlot` with
their own identity and request classes.

## Dashboard Layout And Input Ownership

The supported minimum remains 80x12. `compactLayout` selects a focused-pane body
below 30 rows; `focusedLayout` also applies to explicit zoom. A normal frame reserves
one header line, two measurement lines and two footer lines before allocating body
space. Focused lists keep a one-line bottom-tab strip, including when Providers or
Usage has focus. Stacked layouts reserve at least twelve stats rows and six bottom
rows; pane resizing cannot violate these budgets. Detail consumes the body directly.
List visible-row helpers use the same geometry as rendering, so a selected record
cannot move outside the rendered rows. Identity reconciliation remains TUI-03's
boundary; resize/zoom/focus only clamp viewports and retain selection.

`paneFrame` receives total outer dimensions, fits content before Lip Gloss can wrap
it, and reserves its borders. Lip Gloss v2 `Height` includes borders. ANSI-aware
cell width/truncation/hard wrapping preserve wide and combining Unicode; fitting
does not slice UTF-8 or style escapes. Optional overflow hints yield to data rows
when the pane is full. Footer controls reserve their own width before contextual
hints, and the second line retains independent connection receipt/retry state.
Payload/block inspection uses the fixed-chrome wrapped detail workflow below.

`input.go` owns dispatch, with derived modes `inputBrowse`, `inputDetail`,
`inputHelp`, `inputSearch` and `inputTooSmall`. Ctrl+C always quits and Ctrl+R remains a nonblocking
connection retry. Help handles only scroll/close/quit plus that reserved retry;
other keys cannot reach hidden pane handlers. Esc unwinds help → detail → zoom →
quit. Enter opens/closes provider and bottom details, never zooms; z toggles list zoom
and is inert inside already-full-body detail. Tab/Shift-Tab changes focus, numbers
select bottom tabs, and brackets move previous/next in numbered order. These
navigation actions first call `closeDetail`, which invalidates/cancels remote
detail/decision slots and clears associated paused buffers. Block decisions have
only a/s/d bindings; numbers cannot mutate. Usage filters and log/payload order
keys require the corresponding focused pane. An undersized warning owns input too.

### Captured Text And Selected-Finding Decisions

`inspection.go` renders payload/block details with fixed ID/finding, scope/status
headers and a wrapped-row/cap footer, leaving at least one content row at 80x12.
All original within-cap text is reachable by line/page/Home/End navigation. Full
metadata is repeated in the body when its fixed header needs cell truncation.
Control bytes and invalid UTF-8 are escaped before wrapping; captured ANSI cannot
alter terminal state. Payload output keeps the existing 64 KiB byte cap and reports
pretty-output truncation and the three existing body truncation flags. Block capture
truncation is explicitly unknown: its existing wire shape has neither flags nor
original lengths. No completeness claim, reconstructed hash or new RPC is needed.

Block n/N cycles one selected finding. a/s/d sends a one-element hash list, requiring
an existing lowercase 64-hex SHA. The scope is persistent GLOBAL future matches,
never replay of the original request. Hash-equivalent findings share the effect.
While a decision is outstanding the selected finding is locked; duplicate actions
are suppressed. The request slot captures the ID/action/hash and lifetime context on
the model loop. Results must match generation, capture, action and hash before they
can change state or enter the bounded paused-result slot. Closing cancels/invalidates
and clears captured text, decision results and paused buffers; cancellation does not
promise rollback of an already committed server mutation.

An open detail retains at most one result per captured hash (bounded by its findings).
An acknowledgment is successful only for ok=true, the requested action and count=1;
success suppresses the same action on that hash even after finding navigation. A
different action deliberately replaces it. Error/invalid acknowledgments leave the
outcome unknown and permit explicit retry. No automatic mutation replay is introduced.
The list explains take-once consumption before Enter, and detail keeps consumption,
pending/error/success, scope and controls visible. Existing operator authorization
and detail-only body confidentiality remain the server boundaries.

### Input Contract For Requests/Search

`search.go` routes its derived `inputSearch` mode **after** reserved Ctrl+C/Ctrl+R
handling and **before** q/help/pause/navigation. It retains at most 256 printable
Unicode characters and one applied query per searchable pane. q/p/h/?/digits/brackets
are text; Esc cancels without changing the applied query, Enter applies, Ctrl+U
clears the editor (or the applied query in browse mode). Arrows/Home/End and
Backspace/Delete edit locally. The first footer row holds a cell-bounded, horizontally
scrolled prompt and apply/cancel/quit hints; the live connection line stays independent.
Help is available after leaving the editor; no edit key falls through to pane actions.

Queries AND whitespace-separated case-insensitive substrings. `field:value` limits
a term to one supported field; unknown fields match nothing. Bare terms search all
supported fields. Requests support id/client/tenant/model/resolved/provider/status/op,
Logs support structured id/level, and Payloads support id/model/resolved/provider/
status/method/path. Local queries combine with existing pane status/level filters,
use cached bounded lists and work while paused. Applying/clearing resets that list's
position; refresh anchors the currently displayed ordering. Payload responses still
use the existing generation/cancellation/pause slots; no search worker is added.

## Dashboard Recent Completions And Correlation

Tab 5 is Requests; tabs 1–4 keep their meanings. The pane reads the existing global
200-entry completion ring newest-first, independent of disk payload logging and rate
buckets. `accounting.Event.RequestID` and `PublicModel` are optional additive metadata
from the HTTP handler's deferred completion boundary. `Model` keeps existing billing
categories (including rejection sentinels); `PublicModel` preserves a submitted model
on rejection. Provider/UpstreamModel identify the final result's resolved provider and
**configured** model name, not an invented attempt or the provider's wire model name.
Pre-dispatch/transport failures can have no resolved target. Tokens are reported counts;
zero may mean unreported. HTTP status is the sent status, including for SSE streams.
Only recognized inference operations enter this ring, after response handling finishes.

The shared `ringBuffer.push` boundary stores a detached diagnostic copy **after**
full-event billing, rate and lifetime aggregation. Named byte budgets in
`accounting/recent.go` apply to every string: `RecentIdentityBytes=256` for RequestID,
Tenant, Client and Provider; `RecentModelBytes=512` for PublicModel, Model and
UpstreamModel; `RecentOperationBytes=64` for Operation. Thus
`RecentEntryStringBytes=2624` and the 200-entry ring owns at most 524,800 string
content bytes, plus fixed event/flag/allocator overhead. Even under-budget strings
are cloned, so short substrings cannot pin oversized caller backing allocations.
Over-budget valid UTF-8 retains the longest complete-code-point prefix within its
budget; no ellipsis is inserted into identity text. Under-budget values stay exact.
`RecentEntryJSONBytes=6*2624+1024` is a conservative per-event JSON allowance,
including worst-case string escaping and fixed metadata; the recent array is at
most `2+200*(RecentEntryJSONBytes+1)` (3,353,802) bytes. This is a bound on newly
retained diagnostic recent metadata, **not** total process heap, accounting keys,
catalogs, logs, other snapshot components, old-server data or total RPC size.

Optional capitalized RPC `Truncated` contains boolean field names (RequestID,
PublicModel, Tenant, Client, Model, Operation, Provider, UpstreamModel); absent/false
means no reported truncation, and old snapshots retain their existing fallback.
The fixed boolean struct keeps Event comparable. Optional `RecentSequence` and
`ProviderID` are uint64 decimal **strings** in JSON, avoiding JavaScript rounding.
The ring assigns the sequence to distinguish otherwise identical bounded completions;
it is local to that aggregator, not an external request/correlation ID. ProviderID
joins the existing exact-name `provider_stats[].ProviderID` for P95 grouping without
retaining full provider names in the ring. The aggregate registry is append-only;
snapshot builders read recent before provider summaries so every emitted ID can
resolve even during concurrent recording. The TUI resolves IDs before grouping;
legacy events use EventProvider, but truncated provider/model text without a mapping
is unavailable rather than an exact key. Durations/counts and all full accounting,
billing/filter/routing identities remain unchanged. MemoryRecorder remains an exact
event recorder, not the bounded production diagnostic ring.

Requests marks affected list rows `[truncated]` and detail enumerates shortened
fields; search matches only retained text. A truncated RequestID disables l/v
correlation and its action hints. Other truncated fields do not disable an exact
RequestID. Never use a truncated prefix or RecentSequence as an exact external
correlation key.

At the TUI presentation boundary, `metadataText` escapes data-owned LF/CR/tab/ESC,
all other Unicode control characters, Unicode line/paragraph separators and invalid
UTF-8 bytes before row composition or wrapping. Literal backslashes are doubled
(actual newline displays as `\n`, the two-character backslash-n string as `\\n`);
double quotes are escaped and printable Unicode/combining text/emoji joiners remain.
Application-owned row separators and styling are applied independently. Each Requests
completion occupies one logical summary row, so fitting cannot hide its selected
marker behind data-owned lines. Detail wraps the escaped text and remains scrollable.

`metadataDisplayBytes=512` limits source bytes processed per presentation value at
complete code-point boundaries, with at most 2,048 escaped bytes plus the explicit
`[display clipped at 512 bytes]` suffix when needed. Every newly retained recent
field fits without further clipping; oversized legacy/sibling values receive that
separate presentation notice. The helper also covers shared Usage identity detail,
correlation/filter labels, payload summary fields and payload ID titles. Captured
payload bodies retain their existing bounded multiline inspection contract. Stored
events, full grouping identities, raw search values and exact correlation keys never
use this display encoding; display clipping alone does not disable intact-ID
correlation or fabricate a retention flag.

Request detail copies one selected completion, so refresh/expiry never substitutes
another request. List anchors use completion metadata (including ID and timestamp),
which also distinguishes reused caller IDs; missing rows use the clamped old position.
No body, credentials, additional history or export joins this feed. Old snapshots use
available Model metadata and explicitly lack ID correlation. Usage Enter copies the
top visible exact tenant/client/model/operation/status group; n/N cycles all displayed
groups, including the final rows. Quoted identity text wraps at compact sizes, within
the explicit per-value presentation cap above.

Request-detail l/v enters an exact-ID Logs/Payloads list, retaining a single return
context (request/detail scroll/zoom and target list selection). Target queries and
status/level filters are temporarily bypassed and filter/order keys suppressed;
Esc closes target detail, then restores Requests detail. Explicit tab/focus navigation
abandons the return context. Log IDs come from the logger's pinned structured
`request_id` attribute through optional log JSON `request_id`, never parsed from
unescaped Attrs. Caller-reused IDs may correlate multiple entries; old log snapshots
without the structured field cannot correlate. Payload list reads remain capped at
100; correlation does not page backward or fetch arbitrary missing records. Missing,
disabled, expired/out-of-cap and unavailable metadata have distinct explanations where
the source can distinguish them. Paused correlation browses cached lists only;
remote reads require resume and use existing lifetime/generation guards.

## Dashboard Provider Diagnostics And Metadata

Provider selection is keyed by catalog name across both enabled and disabled lists.
The cursor and top-visible row reconcile independently, then selected-row visibility
wins if their anchors conflict. Detail stores the provider name, resolves against the
displayed snapshot and reports removal rather than silently inspecting another row.
It joins `hasDetail`/`closeDetail`, uses full-body wrapped pagination, and needs no
RPC command or request slot. Pause therefore freezes provider settings, health and
last-check age with the existing snapshot/display clock. Connection receipt stays live.

Additive dashboard RPC fields are optional: `Provider.diagnostics` contains the
header timeout and nullable probe configuration; `ModelPrice.details` contains
display/upstream names, protocol and capabilities; `Alias.session_affinity` contains
an explicit enabled flag and effective header names. Absent/null metadata means
unknown for old snapshots. A present diagnostics object with null probe explicitly
means no configured probe; absent model details do not imply a native protocol.
The remote snapshot keeps availability maps separate from reconstructed config.
These maps and transported data are immutable and catalog-bounded.

`HealthcheckStatus.last_checked` survives source serialization and remote conversion
unchanged. A zero/missing timestamp yields unknown age, and a future timestamp yields
clock-ahead unknown. Probe healthy/unhealthy describes threshold state; latest HTTP
status/reason describes the last attempt, so they need not agree during a threshold
transition. No status record is not proof that a probe is disabled. Provider-wide
lifetime counters are explicitly distinguished from alias/target counts, including
when a provider appears multiple times in one alias.

Diagnostic transport is an allowlist without credentials, credential references,
user-agent values, authorization settings or probe expected bodies. Endpoint/probe
URL sanitization removes userinfo/query/fragment, rejects invalid/opaque/non-HTTP
URLs, and preserves only standard API/health path segments; opaque segments become
`[redacted]`. Error text is reduced to safe status/body-mismatch messages or bounded
transport/timeout/DNS/refused/TLS categories before serialization. The TUI repeats
URL/reason sanitization for older servers and in-process snapshots. HOST displays
the sanitized configured hostname: DNS lookup/cache code was removed entirely, so
View, keyboard navigation and quit have no resolver dependency.

## Goals

- Accept OpenAI-compatible client requests.
- Proxy requests to multiple upstream AI providers.
- Support direct addressing of configured provider models.
- Support aliases that load-balance across multiple provider/model pairs.
- Keep the external API shape consistent even when upstream providers differ.
- Support streaming responses where listed in the current public API surface.
- Keep configuration static, explicit, and easy to validate.
- Package the service as a single binary and Docker image.

## Non-Goals

- Admin API for provider or alias management
- Provider-specific public APIs exposed directly to clients
- Global cross-instance balancing state
- Persistent request queueing
- External billing, invoicing, and quota systems
- Translated-provider image and audio endpoints

## Core Design Principle

The proxy terminates and rebuilds the request. It is not a blind relay.

Reason:

- upstream providers have different authentication schemes and endpoint shapes
- some providers require translation from OpenAI-compatible requests
- aliases must choose one concrete upstream model per request
- model naming exposed to clients is owned by the proxy, not by any single provider

The proxy must:

1. Parse and validate the inbound OpenAI-compatible request.
2. Authenticate the client if auth is enabled.
3. Resolve the requested model string to either a direct provider model or an alias.
4. Select one effective upstream provider/model target.
5. Translate the request into the provider-native format when required.
6. Send the upstream request using the provider credential.
7. Translate the upstream response back into an OpenAI-compatible response.

## API Surface

The current public API surface is:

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

Chat completions and responses support both standard JSON responses and
OpenAI-compatible Server-Sent Events where the matrix lists SSE support.
`GET /v1/billing/usage` is local in-process usage accounting over the proxy's
rolling window; it is not an external billing, invoicing, or quota system.

Future provider endpoints should reuse the same provider, model, alias,
credential, and adapter concepts rather than defining a separate config model.

## External Naming Model

Clients address models using proxy-owned names.

Supported public model forms:

- `<provider-name>/<model-name>`
- `alias/<alias-name>`

Examples:

- `openai/gpt-4o-mini`
- `gemini/gemini-2.5-pro`
- `alias/chat_default`

Name rules:

- provider names must be lowercase
- alias names must be lowercase
- names must not contain spaces
- provider and alias names must not contain `/`
- provider name `alias` is reserved for `alias/<alias-name>` routing
- model names may contain `/` when every slash-separated segment follows the
  same lowercase name rule

Direct model resolution splits on the first `/`, so slash-containing model names
remain unambiguous under `<provider-name>/<model-name>`.

## Request Model

The proxy should normalize inbound requests into an internal request context.

```go
type RequestContext struct {
    Method        string
    Path          string
    Headers       http.Header
    RequestedModel string
    Stream        bool
    Operation     Operation
}
```

Supported operations reuse the same resolver and adapter pipeline for chat
completions, embeddings, responses, image generations, audio transcriptions, and
audio speech.

## Authentication

Authentication is intentionally separate from upstream provider credentials.

Initial auth modes:

- `none`
- `bearer_static`

### `none`

No inbound authentication is performed by this authenticator. With multi-tenancy
disabled this allows anonymous requests in trusted deployments. With
multi-tenancy enabled, the data-plane gate rejects requests without valid
credential identity and workspace scope. Management may still start in `none`
mode, using its separate browser session authentication.

### `bearer_static`

The proxy validates the inbound `Authorization: Bearer ...` token against
statically configured client credentials from HCL.

With multi-tenancy enabled, database inbound keys are also matched by token hash.
Catalog merge copies each enabled, not-yet-expired key's deadline into the live
authenticator as a value, alongside its principal. Authentication snapshots own
their credential maps and expiry values; changing a database row or merge input
cannot mutate an already-published snapshot. A zero expiry value represents a
non-expiring key.

Each authentication checks the matching key's deadline against the server clock:
at or after `expires_at`, it returns the standard invalid-client-token error
(`401`, `auth_failed`) without database I/O, a timer, or a catalog reload. The
clock is supplied at construction for deterministic boundary tests and defaults
to `time.Now`. This gate covers model listing, billing usage, and inference,
including requests for SSE. Already-authenticated requests and streams may finish
after expiry. Static HCL clients and database keys without expiry remain valid.
Rotation, disabling/deletion, and edits to expiry still activate through the
existing catalog reload path (automatically after admin API mutations or on
`SIGHUP`); a failed reload preserves the previous snapshot and its deadlines.

Model allowlists and request buckets use a typed credential ID. For a static
client, the ID is its HCL client name in the static namespace; for a database
key, it is the row UUID in the database namespace. A database key's `name` and
`tenant` are reporting labels, not inputs to these decisions. Rotation preserves
the credential ID; deleting a key and issuing a new one gives it a new UUID.

Workspace scope is a separate value with explicit presence. A static client has
System scope; a database key has the scope of its persisted workspace. The
all-zero System UUID is valid when scope is present, not a wildcard or evidence
of missing authentication. `none` returns no principal and therefore no workspace
scope. A DB credential without an explicit workspace or valid key ID is not
published by the authenticator.

Each static client may also define:

- optional `tenant`
- optional `allowed_models`

`allowed_models` applies a per-credential allowlist against the proxy-visible model
name, including both direct `<provider>/<model>` strings and `alias/<name>`.

The hosted merge attaches explicit workspace ownership to each provider and
alias in the immutable serving catalog; a model belongs to its provider.
File-managed entries get the stable System ID, and managed entries take their
row's workspace. The serving check is the intersection of the public-name
allowlist and that workspace's inventory. Before resolution or capability and
target selection, it requires every alias target to exist in the same
workspace and checks the base of a derived provider as well. It neither prunes
the alias pool nor checks target names against the credential's allowlist. A
workspace denial uses the same response as a missing name. Listing applies the
same check before rendering cards and alias targets. Scoped resolution carries
the admitted workspace into dispatch; hosted direct dispatch rejects an
unscoped result, and alias dispatch resolves its frozen pool within that scope.
A selector cannot introduce a target outside that pool. Reload publishes auth
and ownership with the routing snapshot, without per-request catalog database
reads. Admitted inference and deferred execution retain their old snapshot
instead of consulting a replacement catalog during retries or finalization.

The proxy also records in-process accounting events keyed by:

- immutable credential ID, with distinct static and database namespaces
- workspace scope with explicit presence (System is not an anonymous wildcard)
- tenant
- client
- model
- operation
- status

These events are also aggregated in-process by the same key dimensions over a
rolling 24-hour window to form the first billing/accounting scaffold. The
window is maintained with bounded one-minute buckets whose start times are in
the rolling window, rather than lifetime totals or idle-key eviction.

`Event`, `Summary`, all retained grouping keys and lifetime `UpstreamSummary` keep
credential/workspace identity internally. These fields use `json:"-"`; metrics
retain their existing operator label dimensions without adding immutable-ID labels.
Ordinary request completion captures the authenticated principal from its admitted
dependency snapshot; deferred execution copies that principal before scheduling.
Later auth/catalog publication cannot relabel or reassign an admitted completion.

`GET /v1/billing/usage` exposes DB rows only for the caller's immutable
credential/workspace pair. Both public and attributed upstream rows are filtered
before cost joins. A `Filter` defaults to deny; all-usage and trusted static tenant
filters are explicit. DB labels do not authorize another key, even within the same
workspace. A label edit partitions display rows while preserving access to all of
that key's retained label snapshots. Rotation preserves identity; deletion/recreation
cannot inherit history. No query/header selector or creator role grants a wider view.
HCL tenant reporting combines only same-tenant static clients in System; tenantless
static reporting keeps only that client's tenantless rows. File-only anonymous
reporting remains unfiltered. Workspace-wide reads require separate explicit
management/operator authority; this change adds no RBAC endpoint.

Billing buckets additionally distinguish the requested public model from the
resolved provider and configured target model (not its wire `upstream_name`).
`BillingSummaries` returns public usage and attributed upstream usage from one
locked, pruned snapshot. Both views therefore have identical retention, including
under concurrent recording and at the window boundary. Alias cost sums only the
targets actually recorded for that exact credential/workspace, public model, tenant,
client, operation and status; other keys, direct traffic and other aliases sharing a
target cannot contribute.
Current alias membership is not used to reconstruct historical routing. A removed
target can still be priced if its provider/model price remains in the current catalog.
Hosted price lookup is restricted to the caller's workspace, so recreating a
retained provider/model name in another workspace cannot contribute a foreign
price. The retained row remains available but its estimate becomes unavailable.

The one-minute bucket cutoff is inclusive: a bucket is removed when its start is
strictly older than `now - 24h`. This can expire an event up to one minute before
its exact age reaches 24 hours. Recording and billing reads prune the same buckets;
late expired events do not retain keys and future timestamps are clamped to the
recorder clock for bucket placement. At most 1,441 minute buckets remain at a time;
entries scale with distinct identity/public-model/target/operation/status combinations
within that window, not event count. Idle expired state is reclaimed on the next
record or billing read. The test-only memory recorder retains all its events.
Provider counters (`ProviderSummaries`) remain global lifetime counters. Lifetime
`UpstreamSummaries` retain credential/workspace partitioning internally and the
dashboard explicitly combines them for its existing operator label aggregates.
The recent event ring retains its independent bounded policy.

`estimated_cost_usd` is a rolling, process-local estimate using **current catalog
prices**, not historical price snapshots, a cross-instance total or an upstream
invoice. For aliases, every retained
request and token counter must reconcile with attributed target usage, and every
contributing target must have pricing. Otherwise the field is omitted for the
entire row, never emitted as a partial sum or an even/request-weighted split.
An unused unpriced alias target does not prevent an estimate. Both direct and alias
estimates require positive rates for consumed token categories; cache-write and
explicit cache-read tokens retain the pricing model's input-rate fallback. Generic
cached tokens require a cached rate. Configuration does not distinguish omitted
rates from explicit zero rates, so a zero applicable rate is conservatively treated
as incomplete for this endpoint. Zero recorded usage with an otherwise priced,
fully attributed target can still produce a zero estimate. This does not establish
that upstream usage reporting was complete. Dashboard estimation and durable quota
ledger pricing retain their separate semantics.

### Database Key Spend Lifetime

Multi-tenant quota spend is persisted separately from the rolling in-process
billing view. Migration `000008_preserve_key_spend.sql` gives each database key a
durable `spend_key_identities` row containing only its UUID and workspace UUID.
Existing keys are backfilled; an insert trigger creates future identities in the
same transaction as the credential. The migration locks key writes while
backfilling and changing the ledger foreign key, so concurrent key creation or
deletion cannot leave a gap. Applied migrations are unchanged.

The ledger references `(key_id, workspace_id)` in this identity table instead of the
live credential. Key deletion therefore preserves both existing entries and the
ability to insert usage from an already-admitted request, including SSE completion.
This requires surviving owner/workspace references and a successful insert;
it is not a guarantee of durable billing after owner or workspace deletion.
Unknown keys and cross-workspace key references still fail at the database
boundary. No HTTP-layer fallback, ignored foreign-key error, or join against live
keys is needed. Existing store insertion and aggregation methods retain their
contracts, including per-key attribution after deletion. Legacy ledger rows with
inconsistent key/workspace pairs cause an atomic migration failure rather than
silent reattribution.

Each entry keeps the workspace and user/team owner captured by authentication;
sharing a key does not charge its other users or teams. Replacing a deleted key,
including reuse of its name, creates a new identity without restoring the owner's
budget. The 30-second spend cache and new tracker/store instances read the same
durable scope totals. A workspace administrator's explicit `reset_spend` sets
the quota offset to the sum visible at reset; it deletes no ledger entries or
identities. Admitted requests recorded after that sum count against the reset
budget even if their key has since been deleted.

Identity rows live for the workspace's lifetime, including keys with no spend,
and contain no token hashes or other credentials. Workspace deletion still
cascades to ledger and identities; user/team deletion retains the existing
`SET NULL` ownership behavior. This migration cannot recover spend already erased
by older key deletions. Accounting remains completion-based with the existing
cache lag and possible concurrent budget overshoot; database failures are logged
by the caller and are not covered by a durable retry queue.

The current release has no funded workspace pool, hard spending bound or payer
allocation. `scope_quotas` permits only user/team scopes. Ownerless DB keys retain
key/workspace ledger attribution without either owner quota; static and anonymous
traffic bypass the DB ledger. Budget checks use lifetime recorded owner cost minus
reset offsets with 30-second process-local spend caches; TPM windows count only
completed tokens locally. There is no admission reservation or cross-replica
settlement. Missing usage can omit entries and missing/incomplete prices can
produce zero/underestimated cost. The durable ledger is not the rolling estimate
and neither is an upstream invoice.

Existing entries survive user/team deletion with the relevant owner foreign key
set null. New completions carrying a deleted owner's admission snapshot instead
fail that foreign key; rolling identity capture does not repair the durable gap.
Do not erase or silently reattribute durable ownership to promise funded bounds.
The [spending contract](../website/docs/operations.md#spending-contract-owner-quotas-not-funded-workspace-caps)
records current authority, overshoot and clearly deferred reservation,
reconciliation, missing-data and crash/recovery prerequisites.

### Quota Read Availability

Admission reads budget and public-model TPM policy for each database key owner
before dispatch. Only `sql.ErrNoRows` means absent policy; other read errors
propagate to a controlled JSON `503 quota_unavailable`, including SSE requests.
The server logs the underlying cause without returning it to the client.
Confirmed budget and TPM denials retain `403 budget_exceeded` and
`429 tpm_exceeded`. Static credentials bypass this database-owned quota gate.

Spend is required for admission only when the budget is positive. Cached spend
is usable for the existing 30-second TTL; a failed cold/expired read publishes
no value and never extends the prior cache entry. Policy reads are not cached.
Admin views aggregate spend independently of whether a budget row exists and
propagate read failures rather than presenting zero. Admin updates initialize
absent policy only on `sql.ErrNoRows`; operational errors stop that write.
Storage errors in admin quota routes are logged and returned as controlled
`500` messages, explicitly identifying saved edits if only the response-view
read failed. This does not introduce multi-row quota-update transactions or
change completion-based accounting, spend-cache lag, or ledger-write retries.

### Administrative Membership Transactions

Workspaces own tenancy: tables `workspaces`, `workspace_members`, and
`workspace_teams` joined by `workspace_id`, served at
`/_internal/admin/workspaces` with `X-Workspace-ID` selection. Kinds are
`personal` and `organization` plus the `system` flag. A `personal` workspace is
auto-created exactly once per user at registration and rejects teams and extra
members; `organization` workspaces are created afterwards for collaboration; the
`system` workspace owns global inventory and cannot be deleted.

`internal/store/membership.go` owns insert-only `AddMembership`/`AddTeamMember`,
explicit `SetMembershipRole`/`SetTeamMemberRole`, and membership removals.
`SetMembershipRole` requires the initiating actor ID for the existing workspace
self-demotion rule; callers authorize the actor before invoking the store.
Team self-demotion is permitted with a remaining administrator. Duplicate adds
return `ErrMembershipExists`, never mutate roles, and map to actionable HTTP 409.
Role/removal guard errors map to HTTP 400; missing rows map to 404. Initialization
may add members to an adminless workspace/team; an established admin set cannot be
reduced to zero by a membership transition or user-deletion cascade.

Every membership transaction uses PostgreSQL READ COMMITTED. The shared mutex is
the containing workspace row, acquired by `lockMembershipWorkspace` with
`FOR NO KEY UPDATE` and held through commit/rollback. Current role and admin count
are read **after** the lock; counts from route prechecks are not used. One workspace lock
also serializes its teams, avoiding team-first lock ordering and allowing atomic
multi-team offboarding to use the same boundary. `lockTeamMembershipWorkspace` resolves
the immutable team workspace, takes the workspace lock, then rechecks that the team exists in
that workspace. No team-reparenting API is supported.

Membership additions first acquire `lockMembershipUser` (`FOR KEY SHARE`), then
the workspace lock; team additions check current workspace membership inside that critical
section. `DeleteUser` takes the user's `FOR UPDATE` lock before discovering and
locking affected workspaces in ascending UUID order. This prevents an addition
from slipping into its cascade after discovery. All workspace/team administrator checks
and the user delete share one transaction, so a failed handoff preserves the whole
account. Do not acquire a user lock after a workspace membership mutex, and do not call a public
transaction-opening membership method from an existing membership transaction.

Invitation acceptance reads the current scope and takes a KEY SHARE lock on its
workspace before locking the invite, preventing inversion with workspace
deletion's parent-to-invite cascade. It rejects an intervening scope change before
writing and checks expiry using database wall time after the invite lock. The
parent lock permits the later membership NO KEY UPDATE mutex and does not block
other membership transactions. Its new user is private to the acceptance transaction;
existing-user additions retain the user-before-workspace-mutex order.
Acceptance calls transaction-local `insertMembership`
after locking the current invite and creating its new user. Registration uses it after inserting
a new user and new workspace. Neither can change an existing membership role. Bootstrap
uses `AddMembership` and ignores only the explicit duplicate error, preserving
its idempotent insert-only semantics; personal-workspace initialization uses the
same add boundary. Whole-workspace/team deletion destroys that scope rather than
transitioning a surviving membership set.

Signed-out `/invite` uses the existing atomic redemption API even when public
password registration is closed, then offers normal sign-in. The recipient pastes
a separately delivered code on the clean route; the browser app does not read
codes from URLs. Redemption sends the code only as the POST body's `token` and
keeps form/service state out of persistent storage and query/mutation caches.
Request failures are sanitized rather than retaining an Axios request body. The
HTML referrer policy is `no-referrer`. Invitation responses are non-cacheable and
application access logging excludes bodies. Previously shared code-bearing URLs
must be treated as exposed, even if the address no longer shows the code. Bare
`multi_tenancy {}` retains its public-registration default of
true; new wizard setups default false. Neither controls SSO provisioning: OIDC
admits existing accounts only, including previously redeemed invitees. Missing
users and database lookup errors fail closed distinctly; no SSO-created account,
workspace or System enrollment is permitted. Disabled users are rejected before
admin-claim updates; failed updates cannot issue a session.

`DeleteMembership` takes the workspace lock and checks every affected team membership
with `protectTeamAdmin` before deleting anything. It atomically deletes that user's
team memberships in the workspace, direct user shares on the workspace's keys, and workspace
membership. A sole-team-admin refusal requires an explicit handoff and leaves all
memberships/shares intact; a storage failure rolls back the entire cleanup. Team
additions, promotions, demotions and removals contend on the same workspace lock. Acquire
multiple workspace locks in UUID order if needed; no separate team locks are required.
Raw SQL fixture teardown may bypass these product invariants only in tests.

Non-system callers need current containing-workspace membership at shared key management
and team-admin gates, key detail visibility, and team quota GET/PUT admission.
Historical surviving team/share rows alone cannot authorize access. The admission
check does not retroactively cancel an operation already admitted before removal.
Offboarding preserves other workspaces, key ownership, team-wide key sharing, quotas and
historical spend. Ordinary re-add restores no team membership/admin role or direct
share; preserved personal ownership becomes usable again with current membership.
API bearer credentials are separate from account management access: offboarding
does not rotate, revoke or disable keys, including personal keys. Operators must
explicitly rotate/revoke previously distributed credentials when required.

Account deletion is different: `owner_user_id ON DELETE CASCADE` removes personal
keys in the existing user/membership transaction. The HTTP delete boundary marks
confirmed deletion with user-deleted/ID headers and requests catalog activation
once after commit, before reporting success. A failed activation retains the old
credential map and returns the controlled saved-but-activation-failed response;
the deletion is not rolled back. Recovery is operational reload/restart, not
repeated DELETE. Team/other-user key identities and spend-key identities remain;
ledger user references follow the existing SET NULL behavior. No per-request
membership lookup or cancellation of previously admitted work is introduced.
This is receiving-instance activation, not replica convergence.

### Atomic Key Issuance

`IssueInboundKey` is the authorized HTTP issuance store boundary. It copies the
candidate, includes the intended owner's grant, deduplicates proposed grants,
and commits the inbound key and both binding tables together at READ COMMITTED.
It locks actor/recipient/owner users in UUID order with SHARE, then the workspace
with NO KEY UPDATE, then referenced teams with KEY SHARE in UUID order before
insertion. Current enabled actor authority and owner/grant eligibility are
rechecked inside that critical section. `validateKeyManager` preserves global/
workspace administrator, own-personal and team-administrator restrictions;
non-global actors require current workspace membership. The existing user-first
deletion and workspace membership/offboarding mutexes prevent stale issuance
from racing a membership change or user deletion. Trusted `CreateInboundKey`
remains a low-level insertion helper, not the HTTP issuance path.

Only successful commit publishes the candidate ID back to the caller. Key/grant
write failures roll back everything and never request reload. Confirmed commits
set saved/ID/Location response headers and request activation once before the
creation view is read. Activation/view failures identify the durable key and
direct the caller to authorized read plus rotation, without returning a bearer.
Rotation shares this saved/activation/recovery response contract. Only a hash
and display prefix persist; there is no plaintext storage or replay mechanism.
The globally unique key name prevents a repeated creation from silently issuing
a duplicate: conflict directs the caller to read and rotate the existing key.
Transport loss or an indeterminate commit must be reconciled through that name,
not inferred to have rolled back from missing response headers. Database commit,
presentation and local activation are separate outcomes, not a distributed
transaction or multi-replica acknowledgement.

### Atomic Key Policy Updates

`UpdateInboundKeyPolicy` accepts a field patch plus optional replacement of both
sharing sets. PUT parses/validates the complete request before invoking it, and
the store rechecks grant eligibility and the actor's current authority. Missing
policy fields stay untouched; null has the same omission semantics. Either
non-null binding list replaces both sets (an omitted counterpart is empty), while
omitting both preserves sharing. `SetExpiry` distinguishes preserving expiry from
clearing it. The key's identity, owner, and credential are never policy columns.
Rotation and revocation write only their credential/enabled columns so stale
route snapshots cannot overwrite a concurrent policy commit in either order.

The READ COMMITTED transaction locks referenced users plus the actor with KEY
SHARE in UUID order **before** the containing workspace's NO KEY UPDATE lock. This
matches user deletion's user-before-workspace order. After the workspace lock it revalidates
user membership and locks proposed teams with KEY SHARE in UUID order, before
locking/re-reading the current key with NO KEY UPDATE. Team-before-key avoids
inverting team deletion's cascade into key ownership/shares. It then checks the
current active account, system/workspace admin status, personal ownership or team-admin
membership; non-system actors must still belong to the workspace. Membership role edits
and offboarding share the workspace lock, so they cannot invalidate a checked grant or
manager before commit. Standalone `SetKeyBindings` uses the same grant validation
and lock path, including the creation caller. Raw store callers of that method
remain responsible for actor authorization.

All policy writes and both sharing deletes/inserts use this transaction; any
failure rolls back fields and grants together. The HTTP handler activates once
only after commit, before querying response views. Rejected mutations never
activate and cannot reappear on a later reload. A valid commit followed by reload
failure keeps the saved state and returns the existing `saved but activation
failed` response while the old runtime remains active. Key creation's broader
multi-step persistence/activation flow is outside this PUT transaction contract.

### Catalog Aggregate Writes And Publication

Managed provider materialization checks its inheritance base's ownership before
inspecting base inventory or attaching credentials. The management inventory
uses the destination row's workspace, not the author's global authority.
Alias write validation builds only the referenced providers and their bases from
that workspace's saved inventory and
checks every expanded target against the same ownership-aware catalog rule
used by serving. Missing and foreign references are indistinguishable in
validation responses. Config-backed resources are explicitly System-owned in
hosted merges and management reads. A managed System derivative can use a
System static base, but tenants cannot.

Merge/startup validates disabled derivatives too, and refuses provider or alias
names present in both static config and managed storage. Previously activated
managed snapshots are not static definitions and are rematerialized from storage.
No map assignment can silently override static inventory or reassign ownership.
Failed merges publish no partial catalog and leave admitted runtime state intact.
The existing CLI database validation runs this same full graph preflight.

Provider creation commits metadata and models in one store transaction. Provider
updates commit metadata and an optional model replacement together; omitted/null
models preserve the existing model rows, including their identities. Credential
PUT uses the same provider write boundary without replacing models. Alias parent
and target writes remain transactional. Failed writes do not publish generated
IDs/timestamps into caller objects or mutate caller model/target slices.

Provider and alias writes compare the previously read `updated_at` revision in
their SQL UPDATE. A mismatch or concurrently deleted row returns a conflict rather
than overwriting newer state. Revisions advance by at least one PostgreSQL
microsecond. Standalone provider-model replacement updates/locks the parent first
and advances its revision in the same transaction. Thus a provider's metadata and
model reads used for validation cannot be committed over a concurrent aggregate
or credential edit. A conflict requires a fresh read and validation; this also
preserves omitted fields in alias updates. Direct SQL writers must maintain this
revision protocol. These locks do not change the LIFE membership/key lock order.

All managed provider/model and alias aggregate creates, updates and deletes take
the existing workspace row `FOR NO KEY UPDATE` lock before aggregate row locks.
The lock is held through graph validation and commit/rollback, including standalone
model replacement and Copilot device-flow consumption. User/actor locks, when
required by the existing lifecycle/flow boundary, remain before the workspace;
flow/provider/alias locks follow it. No referencer-first, provider-before-workspace,
workspace-before-user or cross-workspace lock inversion is introduced. Catalog
names and workspace identities are immutable on aggregate updates.

The store's graph guard reads minimal current provider identity/reference metadata,
then lazily reads models and referenced providers in the same transaction.
It validates the edited provider, its reverse derivative closure and every affected
alias's complete target set. Disabled derivatives require enabled, concrete,
same-type bases, and active local model-policy overlays require existing inherited
names. Alias targets must remain enabled/same-workspace and share supported
effective capabilities, including protocol-derived defaults. Static, dynamic and
store graph checks share the same model protocol/capability validator. Provider deletion
rejects existing incoming alias/derivative references before removing models or
device-flow state; referencers must be explicitly retargeted/deleted first.

`CatalogEditOptions` supplies immutable effective static definitions and a
credential-free provider preparer. The mandatory store graph projection checks
reference/inherited-inventory/capability integrity even for direct store writes;
all admin provider, credential, alias and Copilot aggregate paths additionally use
the canonical DB materializer and destination-workspace upstream policy under the
lock. Only actual static System definitions are eligible as external bases;
previously published managed inventory is ignored. No secret decryption, credential
file resolution or upstream I/O occurs in this graph guard. Rechecking current
bases closes alias/child creation versus destructive-edit races without trusting
pre-transaction API validation.

The guard deliberately validates affected dependencies rather than running a full
catalog merge for every save. Unrelated malformed rows therefore do not block
repairing known references or deleting an unreferenced corrupt provider. Full
activation/startup still checks every row. Raw SQL writers and operator HCL edits
are outside managed-write serialization and must preserve references and pass
preflight; this is not a runtime/DB or replica-wide transaction.

Catalog create/update handlers separate persistence from fallible presentation:
after commit they request activation exactly once, then query the response view.
Validation and generic dependency rejection return 400, concurrent aggregate edits
return 409, and storage errors return a
controlled 500 (`could not save catalog edit`); none requests activation. Activation
failure returns `saved but activation failed`, retaining the complete DB edit and
old runtime. A subsequent view failure returns `saved but response view unavailable;
read current state before retrying`. Storage/activation/view causes are logged
server-side rather than included in public failure responses. Runtime publication
and database persistence are separate operations, not a distributed transaction:
unrelated operational/config/credential failures can still reject activation of a
valid committed graph edit, and later valid reloads load the latest saved catalog.
Provider deletion also reports the durable saved header before activation.
A response view may reflect a subsequent committed edit.

Database catalog merging receives the runtime's root defaults on startup, reload
and CLI database validation. Concrete rows inherit an omitted timeout/user-agent,
OR root/local user-agent forwarding and union root-first forwarded headers using
the static provider rules. `allow_insecure_base_url` is a concrete-row column;
derived rows inherit it from the resolved base together with the base URL and
never carry a row-level override. Explicit true/false admin declarations on
derived providers are rejected before persistence; becoming derived clears an
omitted local flag, and stored true overrides reject catalog load. Derived rows
inherit the already-resolved base settings;
their enabled state and credentials remain local. Defaults are never persisted into
the database row or its admin response view, so clearing a local override and later
changing a root setting remain effective without rewriting saved providers.

### Delegated Provider Credentials And Destinations

`multi_tenancy.allowed_upstream_origins` is operator-controlled HCL/JSON intent,
not managed provider data. `internal/upstreampolicy` compiles at most 128 unique,
exact public HTTPS origins into an immutable policy. Omission/empty lists deny
all; matching canonicalizes hostname case and numeric ports, not paths,
wildcards, subdomains or resource permissions. Configuration load/conversion
validates syntax and public literals without performing DNS or network I/O.

`dbmerge.PrepareProvider` materializes same-workspace inheritance and validates
the destination row's policy before attaching/decrypting credentials. Non-System
rows cannot carry host API-key/sidecar references, caller Authorization
forwarding or cleartext exceptions. Own encrypted API keys and actor/workspace-
bound Copilot database credentials remain supported. Defaults and inherited
effective base URLs and absolute/relative health URLs require approval, even on
disabled rows or when authored by a global administrator. A merge preflights
every provider's destination policy and graph before any DB credential resolution,
so an earlier valid System row cannot trigger a file read ahead of a later
forbidden tenant row. Management reads remain non-secret materialization for
diagnosis; no resolved credential is a response field.

Provider writes and credential-only updates share that preflight. Copilot
provider-bound device starts/polls also check the destination workspace before
creating/claiming a flow, decrypting its challenge or contacting the fixed issuer. A minimal,
read-only actor/authority-checked binding lookup does not select encrypted
columns. Provider saves check effective configuration before resolving a ready
credential. This adds no foreign flow adoption, System membership or credential
rights. Ready flow bindings must match the destination workspace and
create/edit provider identity before any credential decryption, even for a
global author's own System or foreign-workspace flow. Standalone authorization has no provider configuration yet; its fixed
trusted OAuth issuer workflow/transport remains unchanged and separate from
provider destination approval, which is checked before saving/resolving the
resulting provider credential.

Restricted providers carry an internal immutable `OutboundPolicy` snapshot,
never a writable/serialized provider field. Native and built-in-profile
transports check each request's origin and Host authority, disable environment
proxy routing and install a connection-time public dialer. DNS/TCP share a
30-second budget; an empty, invalid, oversized (over 64) or mixed-public/private
answer set fails before any TCP dial. Numeric public addresses are deduplicated
and dialed directly without another lookup; TLS still verifies the original
hostname/SNI. IPv4 special/reserved ranges, metadata addresses, mapped non-public
IPv4, and IPv6 outside ordinary public allocation or in special/documentation/
transition ranges are denied conservatively. There is no production test/private
exception or insecure verification fallback.

Client-pool keys and probe fingerprints include the restriction identity as
well as TLS profile/timeouts. Trusted and restricted clients cannot share cached
connections; changes publish through existing generation ownership/retirement.
Inference, discovery and absolute probes receive the same policy. Same-origin
redirect behavior is unchanged; approving another origin does not relax it.
Failed reloads retain the previous runtime and approvals, so removing a needed
approval requires repairing dependent rows before successful publication.
System/HCL and file-only transport/credential behavior is unchanged.

### Optional Local Rate Limit

The `auth` block may include a `rate_limit` sub-block:

- `requests_per_minute`
- optional `burst`, defaulting to `requests_per_minute`

The current implementation is local to a single proxy instance.

- In `bearer_static` mode, the limiter uses the authenticated credential ID.
  Unchanged rate settings preserve buckets across reloads, including key rotation.
- In `none` mode, the limiter applies to a shared anonymous bucket.

Exceeded requests return `429 Too Many Requests` with `Retry-After`.

Deferred auth features:

- token rotation
- external auth integration

## Resolution Model

### Direct Provider Model Resolution

If `model` is in the form `<provider-name>/<model-name>`, the proxy resolves the
request directly to the configured provider and literal model, if present.

#### Static Model-ID Passthrough

Ordinary direct admission can try a named provider's `model_passthrough` rules
only on an exact catalog miss. The literal resolver stays separate for aliases,
listing, model overlays and peer deferred admission. A hidden, denied,
unsupported or failed exact hit cannot fall back. Matching is local to an enabled
concrete static provider in the caller's scope, from the explicit allowlist:
`openai`, `openai-compatible`, `openrouter`, `zenmux`, `anthropic`, `gemini`,
`opencode-zen`, `opencode-go`, and `github-copilot`. Static bearer grants are
separate from exact allowlists and remain System-only during a database merge;
no database key can receive a rule grant. File-only `none` is an explicit
anonymous opt-in when a rule is present.

Candidate loading compiles at most 32 immutable Go regexes of at most 512
bytes per pattern per provider. Match the whole unmodified suffix (at most 256
bytes, using the existing lowercase slash-separated model-name grammar). All
rules participate in uniqueness before protocol-specific ID shape, capability
or grant checks. Ambiguous or unusable matches preserve the ordinary literal
miss (`403` for an allowlist exclusion, else `404`) without exposing rule
details. Rule protocols, regexes, capabilities and grants publish in one
snapshot on successful reload; a rejected candidate cannot change new
admissions, and admitted streams still use their original runtime.

Every rule declares a nonempty subset of its adapter's supported capabilities.
Zen/Go rules require their own validated protocol; other rules cannot declare
one. Dispatch carries the admitted rule identity and protocol separately from
the wire ID, and uses the existing adapter and its URL, credential and header
policy. Body-based adapters write the unchanged suffix to the upstream
JSON/multipart `model`. Gemini and Zen `gemini` rules require a single bare ID
and place it in a fixed adapter path; the ID cannot select the destination,
action or query. A base override may include a path prefix, but not `?` or `#`
when that provider declares a path rule. Only the adapter adds `alt=sse`.
Gemini rule embeddings batches set each generated `requests[].model` to
`models/<admitted-id>`, agreeing with the path; literal and alias batches
retain their existing body shape.

Admission rejects duplicate or noncanonical model fields and known auxiliary
selectors (`models`, `preset`, and top-level `fallbacks` on native Messages rule
calls only), including on guardrail rewrites. This is a boundary on what the
proxy sends, not a guarantee about upstream behavior or virtual IDs.
Provider/root reasoning policy and same-target recovery still apply to chat
and Responses where supported, never native Messages. Copilot uses its loaded
sidecar credential; no OAuth, exchange or refresh is added. No peer dispatch,
cross-target failover, discovery or new public operation results from a match.

No rule or match is inserted into the literal inventory. Billing and metric
model dimensions use `<provider>/@passthrough/<rule>` and the provider-local
target `@passthrough/<rule>`; `@` falls outside the callable model grammar.
Caller-controlled wire IDs may appear in bounded request diagnostics, not as
aggregate dimensions. Rule usage has no configured price; attribution and
credential/workspace isolation remain unchanged. The accounting identity is
not substituted for the adapter's normal response model value.

### Alias Resolution

If `model` is in the form `alias/<alias-name>`, the proxy resolves the alias and
selects one target from the alias pool.

Each alias target is a concrete pair:

- provider name
- model name

Alias targets must all be valid configured provider/model pairs.

## Provider Model

Providers are configured with two HCL labels:

- first label: provider type
- second label: provider name

Format:

```hcl
provider "<type>" "<name>" {}
```

Initial provider types:

- `openai`
- `openai-compatible`
- `anthropic`
- `gemini`
- `opencode-zen`
- `opencode-go`
- `github-copilot`

Additional types can be added later without changing the external client API.

Provider attributes:

- `display_name`
- `base_url`
- `allow_insecure_base_url`
- `api_key`
- `api_key_ref`
- `credential_ref` (`github-copilot` only)
- `extends`
- `upstream_header_timeout`
- `tls_client_hello`
- `tls_client_hello_spec_file` (static custom profiles only)
- `enabled`
- nested `model` blocks

Provider inheritance is resolved during configuration loading. A provider may
declare `extends = "<base-provider-name>"` to inherit the base provider's type,
`base_url`, effective upstream header timeout, TLS ClientHello settings/profile,
enabled state, and complete model
inventory while using its own provider name and credential.

Derived provider blocks are intentionally restricted:

- the type label remains mandatory and must match the base provider type
- the base must exist, be enabled, and must not itself declare `extends`
- declaration order does not matter
- `display_name` may override the inherited display name
- exactly one local credential form, `api_key` or `api_key_ref`, is required
  (`github-copilot` derivatives require a local `credential_ref` instead and
  reject `api_key`/`api_key_ref`; `credential_ref` is rejected on all other types) # pragma: allowlist secret
- local `base_url`, `allow_insecure_base_url`, `upstream_header_timeout`,
  `tls_client_hello`, `tls_client_hello_spec_file`, `enabled`, and `model` blocks
  are rejected, including explicit TLS defaults; the flag is inherited from the
  base provider together with the inherited `base_url`

After loading, derived providers are ordinary providers. Direct routing,
health, metrics, billing, dashboard inventory, reloads, and aliases identify
them by their own provider names. Aliases do not expand inherited providers;
each target must still list the concrete provider name and model.

### Provider Type Semantics

#### `openai`

Well-known built-in adapter for OpenAI's API.

#### `openai-compatible`

Adapter for providers that already expose an OpenAI-compatible API surface.

This type requires:

- `base_url`

The proxy can mostly pass through OpenAI-compatible request and response bodies
for this provider type, while still applying model resolution, auth, metrics,
and error normalization.

#### `anthropic` and `gemini`

These provider types require explicit request and response translation between
the public OpenAI-compatible API and the provider-native API.

In the current implementation:

- `anthropic` supports translated chat completions and responses
- `gemini` supports translated chat completions, responses, and embeddings

#### `opencode-zen` and `opencode-go`

These provider types share one adapter behind two explicit types. The type
selects the service, never the URL or credential:

- `opencode-zen` defaults to `https://opencode.ai/zen/v1`
- `opencode-go` defaults to `https://opencode.ai/zen/go/v1`

`base_url` is an optional transport override only (same absolute-URL and
loopback rules as other providers); an override never reclassifies the
service, so auth, header, and protocol behavior stay type-driven.

Every model declares a required `protocol` of `chat`, `responses`,
`messages`, or `gemini` (`gemini` is Zen-only and rejected on `opencode-go`):

| `protocol`  | Upstream request                                                                                          | Serves public operations |
| ----------- | --------------------------------------------------------------------------------------------------------- | ------------------------ |
| `chat`      | `POST <base>/chat/completions`, model rewrite, JSON/SSE pass-through                                      | `chat` only              |
| `responses` | `POST <base>/responses`, model rewrite, JSON/SSE pass-through                                             | `responses` only         |
| `messages`  | `POST <base>/messages`, existing Messages translation subset                                              | `chat` and `responses`   |
| `gemini`    | `POST <base>/models/<upstream>:generateContent` (JSON) / `:streamGenerateContent?alt=sse` (SSE), Zen only | `chat` and `responses`   |

A public operation the model's protocol does not serve, and any
`embeddings`, `images`, or audio operation on both OpenCode types, is rejected
before upstream I/O; no chat-to-Responses or Responses-to-chat conversion is
performed. The same model name may use different protocols on each service
(for example `minimax-m3`), so routing comes from explicit configuration,
never from the model name.

Every upstream request sends `User-Agent: aiproxy/<version>` unless the
provider declares a `user_agent` override (or `forward_user_agent = true`,
which forwards the inbound caller `User-Agent` on live inference requests),
and
`Authorization: Bearer <key>` (omitted for keyless Zen providers). Both services additionally send
`x-opencode-session` for prompt caching: a caller-supplied inbound value is
forwarded as-is when it is 1-128 characters of `[A-Za-z0-9_-]`; otherwise a
valid caller `X-Session-Id` is adopted when present, and only then does the
proxy generate a fresh per-request `ses_` + 128-bit hex ID. A caller-supplied
`x-opencode-client` is forwarded under the same validity rule. Missing or
invalid values never fail the request and never create shared cross-client
state. No other inbound headers or credentials are forwarded, and secrets
never appear in errors or logs.

Direct requests never cross services. Upstream Go quota/limit errors are
returned like any other upstream error; only explicitly configured aliases
retry another target, and the proxy never reroutes between services on its
own. The upstream console setting that spends Zen balance past Go limits is an
account setting, not proxy routing permission. Model catalogs are static
configuration; the proxy performs no runtime catalog sync.

#### `github-copilot`

**Hermetically verified; live GitHub compatibility unverified.** The implemented
direct-Bearer/path/header contract is exercised against synthetic local fixtures.
It does not establish application eligibility, GitHub model availability or
exchange/refresh requirements. [COPILOT-LIVE-01](tasks/20260927-102347-copilot-live-compatibility.md)
retains those deferred questions. See the [mock-only workflow](../website/docs/operations.md#mock-only-copilot-verification)
for protocol-unit, composed command/App and real-binary coverage boundaries.

Device-flow provider defaulting to `https://api.githubcopilot.com`. `base_url`
is an optional transport override with the standard URL rules. Declared file
and managed models default to `chat` and may explicitly enable `responses`
and `messages`, individually or in combination with other supported capabilities.
Model-ID passthrough rules remain chat-only. Copilot models do not declare `protocol`.

Provisioning is explicit and headless-friendly:
`aiproxy login github-copilot --client-id <id> --credential <name>` uses the
GitHub device authorization grant with the operator-supplied public client ID
(no secret, no endpoint-override flags), polls with server `interval` /
`slow_down` handling, then persists a structured sidecar
`<secrets-dir>/copilot-<name>.json` (`0600`, restrictive directory, atomic
rename) holding `{client_id, domain, access_token, refresh_token, expires_at,
obtained_at}`. Login never edits HCL, never signals a server, and never prints
tokens; it reports persistence separately from activation.

Providers reference the saved login with `credential_ref { path?, name }`
(`path` defaults to the shared secrets path). The token resolves at load into
a dedicated field (never `api_key`), activates on restart/`SIGHUP`, and
sidecar-only changes leave a running server untouched until reload; failed
reload candidates keep the old runtime. Upstream `401`/`403` requires operator
re-login with the same client ID/name, then reload. Inference preserves upstream
JSON auth errors; `models --upstream` adds an explicit re-login hint. Listing loads
the current sidecar each invocation, independently of the running server's runtime.

Database catalogs additionally support an internal structured credential in
`db_providers.copilot_credential_encrypted` (migration `000009`). Its plaintext
envelope is `{version: 1, kind: "github-copilot", credential: Credential}`; the
nested credential has the same fields as the CLI sidecar. Store helpers
`EncryptCopilotCredential(credential, now)` and
`DecryptCopilotCredential(ciphertext, now)` use existing `EncryptSecret` /
`DecryptSecret` AES-GCM and the existing encryption-key/JWT-secret fallback.
Both validate fixed `github.com` domain, client ID, nonempty printable tokens,
timestamps and expiry; decryption also rejects unknown envelope fields, unsupported
versions/kinds, malformed data and incorrect keys. Failures return the controlled
`store.ErrCopilotCredential`, never payload data or raw crypto/JSON errors.
The caller supplies the validation time (runtime uses current time; transactional
callers should use DB time). These helpers do not write rows or consume sessions.

The nullable dedicated column is exclusive with sidecar and API-key sources and
valid only for `github-copilot`; SQL enforces this for new encrypted credentials,
and runtime validates source combinations before decrypting. Existing rows remain
unchanged with NULL in the new column. BuildProvider decrypts and validates even
disabled stored DB credentials, placing only the access token in `CopilotToken`.
Disabled providers may still omit credentials; disabled sidecars are not read.
Derived providers clear all base credential fields before attaching their own
local DB/file source. Resolved sidecar ref plus token remains legitimate. Root
defaults and local enabled/display-name behavior are unchanged. Static HCL/JSON
still accepts only sidecar references, not raw tokens or encrypted blobs. Admin
views omit secret material. Public device sessions and provisioning handlers are
subsequent WEB-COPILOT tasks, not part of this storage/runtime foundation.

Chat uses `POST {base}/chat/completions` and Responses uses `POST {base}/responses`
with OpenAI JSON/SSE usage handling. Messages uses `POST {base}/v1/messages`
with Anthropic JSON and SSE usage observers, including split usage and cache counts.
All three use the shared path join, model rewrite, stored Copilot bearer, effective
`User-Agent`, and upstream response handling. A base ending in `/v1` keeps only
one `/v1` for Messages. Chat retains API version `2026-06-01`, intent
`conversation-edits`, `X-Initiator: user`, and its existing vision handling.
Responses and Messages use API version `2026-08-01` and derive `Accept` from `stream`.
Responses uses intent `conversation` and sets vision for native `input_image`
content or tool-result output parts in `input`. Messages uses intent
`messages-proxy` and fixed `Anthropic-Version: 2023-06-01`; it sets vision for
`image` blocks in `messages[].content` or in a `tool_result` block's `content`.
The shared send path protects adapter-owned and intentionally omitted headers
(including `Anthropic-Beta`, initiator, interaction and client identity) for
both operations from configured forwarded and fixed headers. Remaining headers
keep their ordinary merge and capture rules. Unsupported operations are rejected
before upstream I/O. Normal alias retry policies apply. Responses uses scoped
encrypted-reasoning handling; Messages forwards native thinking and tool blocks.

#### `zenmux`

OpenAI pass-through gateway. Defaults to `https://zenmux.ai/api/v1`;
`base_url` is an optional transport override only (same absolute-URL and
loopback rules as other providers). Models declare no `protocol` (rejected);
default capabilities are `chat`, `responses`, `embeddings`, with additional
support for `images`, `audio_transcriptions`, and `audio_speech`.

#### `openrouter`

OpenAI pass-through gateway. Defaults to `https://openrouter.ai/api/v1`;
`base_url` is an optional transport override only (same absolute-URL and
loopback rules as other providers). Models declare no `protocol` (rejected);
default capabilities are `chat`, `responses`, `embeddings`, with additional
support for `images`, `audio_transcriptions`, and `audio_speech`. Upstream
inference requests additionally send OpenRouter attribution headers
(`HTTP-Referer: https://opencode.ai/`, `X-Title: opencode`).

## Upstream TLS ClientHello Profiles

`internal/tlsprofile` pins `github.com/refraction-networking/utls v1.8.2`
(BSD-3-Clause; see `THIRD-PARTY-NOTICES`). This is an opt-in ClientHello shaping
boundary, not a replacement for Go's HTTP/TCP stack, a browser impersonator, or
a WAF-bypass mechanism. `user_agent`, credentials, redirects, provider capabilities
and alias retry/cooldown policy remain independent.

The provider-only selector registry is deliberately closed:

| Selector                | Effective profile                                        |
| ----------------------- | -------------------------------------------------------- |
| Omitted or `native`     | Standard host Go 1.27 TLS, not uTLS `HelloGolang`        |
| `chrome`, `chrome-133`  | Bundled `HelloChrome_133`, canonical name `chrome-133`   |
| `safari`, `safari-16.0` | Bundled `HelloSafari_16_0`, canonical name `safari-16.0` |
| `custom`                | Validated operator-supplied static JSON recipe           |

Aliases are frozen mappings to these bundled presets, not downloads of current
browser fingerprints. Empty, wrong-case and unknown selectors fail. Firefox 120
is excluded because selecting its second offered P-256 key share reproduced the
released dependency's [second-key-share failure](https://github.com/refraction-networking/utls/issues/402).
Unsupported presets are not repaired or relabeled silently. Bun/BoringSSL/iOS,
randomized, draft-Kyber, PSK and arbitrary version aliases are not supported.

### Custom Source And Immutable Recipes

Omission means native, with no root-level default or bypass setting. `custom`
requires a nonempty `tls_client_hello_spec_file`; any declaration of that attribute
on a different selector is invalid, even empty. Static derived providers inherit
both fields and the effective profile with their base endpoint, rejecting local
declarations including `native`. Disabled providers undergo the same TLS validation
without acquiring a new credential requirement.

Relative references use the named config file's absolute **lexical** directory,
not the invocation cwd or the resolved target of a config-file symlink.
Inline `AIPROXY_CONFIG` and other source-less loading require absolute references.
Paths are nonempty UTF-8, at most 4096 bytes, without control characters/NUL.
Regular-file symlinks are operator-owned and allowed; directories, FIFOs and devices
are rejected, with bounded nonblocking opening where required. This is not a
filesystem sandbox. Paths have no tilde, shell or URL expansion, and recipe JSON
does not expand `env()`. HCL/JSON config `env()` inlining still applies normally.

In-place configuration editing validates against the actual source file and retains
declared references and `env()` spelling. Conversion resolves custom references to
absolute paths before validating relocated HCL/JSON output. It neither copies
profiles nor makes host-local paths automatically portable across machines or
container mounts.

Candidate construction reads and validates each custom recipe before activation.
The private canonical recipe and content digest include dependency, schema and
policy versions. Runtime validators, provider-client selection and materialization
perform no source-file I/O. Every connection decodes fresh mutable extension/list
objects and generates fresh randomness, session bytes and real key shares; actual
upstream SNI replaces any capture context. Global uTLS dictionaries are not mutated.

The stable custom JSON v1 subset is documented in the
[configuration reference](../website/docs/configuration.md#custom-specification-files).
It is native-shaped JSON, not a Go `ClientHelloSpec` struct marshal or metadata
envelope. Validation precedes uTLS decoding:

- One valid UTF-8 object, at most 64 KiB, depth 8 and 4096 tokens; reject duplicate
  keys, unknown fields, null required arrays, trailing data and contradictions.
- Ordered unique suites (1–64) and extensions (1–32), with at most one suite GREASE
  and two GREASE extensions; compression exactly `NULL`. Require SNI, groups and
  signatures, with versions/key shares for TLS 1.3.
- Restrict versions to TLS 1.2/1.3, groups to X25519MLKEM768/X25519/P-256/384/521
  plus GREASE, signatures to the approved modern names plus advertised-only SHA-1
  names, and ALPN to absent, h1-only or h2+h1 in either order. h2-only is unsupported.
- Groups are bounded to 16 entries, signatures to 32 and shares to three. Share
  order follows groups; allow at most one real classical share and require X25519
  fallback with MLKEM. Real `key_exchange` bytes must be omitted; GREASE uses dummy
  `[0]` only. A private adapter supplies the missing v1.8.2 JSON symbol
  `X25519MLKEM768` without changing the library dictionaries.
- Empty ticket and `psk_dhe_ke` advertisements describe fresh first flights, not
  resumable sessions. Custom ALPS, ECH, certificate compression, raw/generic fields,
  cookies, delegated credentials, early data and PSK identities are rejected.
- Padding `len` is 0–4096; zero selects BoringPaddingStyle, not a fixed zero-byte
  padding rule. A synthetic-SNI dry run must produce at most a 16 KiB ClientHello;
  its generated cryptographic state is discarded.

Errors identify provider/field/index without echoing recipe bytes or arbitrary
source paths. The bare uTLS JSON decoder is not this validation boundary.

### Negotiated Cryptography Is A Separate Safety Boundary

Bundled browser advertisements remain intact; some suites/signatures and other
compatibility fields are advertised but cannot safely be selected by this client.
Removing legacy advertisements while keeping a browser label would misstate the
fingerprint. Instead, post-`ApplyPreset` version bounds allow only TLS 1.2/1.3,
and a read-only guard rejects weak server selections without rewriting wire bytes.
TLS 1.2 must select strong ECDHE with AES-GCM or ChaCha20-Poly1305; TLS 1.3 uses
its three standard AEAD suites. SHA-1/unknown TLS 1.2 handshake signatures and
unsupported ECDHE groups fail, even under synthetic trusted certificates.

The guard reassembles fragmented ServerHello and TLS 1.2 ServerKeyExchange messages,
with 18,432-byte record payload, 64 KiB ServerHello and 4 KiB ServerKeyExchange bounds.
It skips certificate payloads rather than buffering them, and warning alerts cannot
disable inspection. uTLS still checks certificates/hostnames, cryptography,
transcripts, downgrade markers and TLS 1.3 signatures. Cipher/version checks alone
were insufficient: an unguarded trusted SHA-1 handshake was reproduced.

Session caching is disabled, resumed/PSK handshakes and post-initial renegotiation
are unsupported, and **selected ALPS is rejected even with an empty settings
payload** because Go HTTP/2 does not consume it. Custom recipes cannot advertise
ALPS; a bundled preset's advertisement is not a promise to support selection.
No insecure verification flag, weak-cipher opt-in, native fallback, profile retry
or automatic fingerprint cycling is introduced. Native remains standard Go TLS.

### HTTP Transport And Generation Ownership

`internal/upstreamhttp.NewTransport` accepts an immutable profile, optional delegated
outbound policy and exact response header timeout. Trusted native transports clone
the standard Go transport unchanged except for that existing header-timeout option;
tenant restrictions apply as described above. Non-native transports keep Go 1.27 HTTP/1.1/HTTP/2
and expose standard `crypto/tls.ConnectionState` through an internal UConn adapter
so protocol selection follows negotiated ALPN. A bare UConn or a TLS dial hook
alone would not cover HTTP/2 and proxy CONNECT correctly.

Each environment-selected HTTP/HTTPS proxy route gets an immutable inner transport
with `Proxy = nil`; its TLS dialer connects directly or creates an HTTP/1.1 CONNECT
tunnel before upstream uTLS. HTTPS proxy TLS is separate, standard Go TLS with
normal verification and HTTP/1.1 ALPN, never the provider fingerprint. CONNECT
preserves buffered bytes and sends only proxy-URL Basic credentials, not caller or
provider credentials. `NO_PROXY` behavior is retained. CONNECT response headers are
bounded to 10 MiB and a profiled transport caches at most eight total TLS route
entries, including the direct route. SOCKS5/SOCKS5h, HTTP/2 CONNECT and QUIC/HTTP/3
are unsupported for non-native upstream TLS, not silently rerouted.

Actual plain-HTTP requests use the native HTTP path and do not acquire upstream TLS.
An absolute HTTPS health URL uses the provider's profile even when its base URL is
HTTP. Direct TLS and both supported CONNECT routes carry HTTP/1.1 or HTTP/2 according
to ALPN. TCP dial/keepalive remains 30 seconds, TLS handshake 10 seconds and CONNECT
one minute, bounded by earlier context deadlines. Header timeout remains header-only
(factory zero means disabled), inference has no whole-client or stream-read deadline,
and bodies/SSE retain cancellation and existing unrestricted post-header lifetimes.

Application runtime generations prepare their clients before activation and pool by
effective header timeout, outbound restriction identity and profile identity, including custom content rather than
just its path. After successful publication, new work uses the new generation;
retirement closes old idle connections immediately and again as response bodies
reach EOF/Close/error. Already-admitted requests, later alias attempts in their
snapshot and streams can finish. No historical generation map is retained. Failed
reloads discard candidate resources and keep the old immutable bytes and clients,
including after a malformed replacement of the same custom file.

Health probes use fixed probe-owned clients prepared before activation, restarting
on profile/restriction-identity changes while unchanged probes keep their own clients. Failed
preparation leaves active probes intact. Discovery uses one operation-owned retiring
transport across pages and retires it on every exit. Neither path retains retired
inference generations or reopens custom files. Existing probe deadlines and
[discovery pagination/aggregate bounds](#upstream-model-discovery) remain intact;
their separately bounded operations use factory header timeout zero. OAuth/device
authorization and dashboard clients remain outside this provider policy.

### Managed Provider Trust Boundary

Database/API/web UI providers support only the built-in selectors, including
effective inheritance. Arbitrary server-local file access is not delegated to any
administrator role: custom selectors, file or inline-spec declarations are rejected
before commit/file reads, even if empty/null, and a managed derivative cannot extend
a static custom base. Credential-only PUT rejects TLS declarations too.

One SQL selector column defaults to empty, meaning omitted rather than explicitly
native. Existing rows preserve native/inheritance defaults. Missing API input
preserves the stored selection on update; `native` resets a concrete provider;
explicit empty/null/wrong-case/unknown selections fail. A concrete-to-derived update
clears the old local selection only when its incoming TLS field is omitted. All local
derived declarations, including `native`, are invalid. Invalid stored rows reject
startup/reload rather than being ignored.

Views expose `tls_client_hello`, `tls_client_hello_effective`,
`tls_client_hello_inherited` and `tls_client_hello_static_only`, never file paths or
recipe content. The selector can describe an inherited base selection; effective
names are canonical. Provider-type metadata supplies `tls_client_hello_selectors`.
The UI offers these built-ins, shows inherited profiles without local overrides and
labels static custom profiles read-only. No new global authorization or capability
surface is added; existing saved-versus-activated and receiving-instance-only
activation semantics apply.

### Local Capture Evidence And Limits

The standalone developer program under
[`scripts/tls-clienthello/`](../scripts/tls-clienthello/README.md) measures an installed
Bun `fetch` executable, not a serving dependency or a `bun = chrome` alias. Fresh
minimal-environment children have isolated HOME/cwd, an empty Bun config, no dotenv
or auto-install, disabled proxies, literal loopback requests and synthetic localhost
SNI. The parent environment is unchanged; no credentials, external provider traffic,
HTTP body or privileged packet capture is required. Process/socket/reaping work is
bounded. The selected executable is trusted operator input, not a hostile-code sandbox.

An explicit exporter creates accepted recipe JSON separately from secret-free
version/platform/API/condition/digest/comparison metadata. Byte-structural comparison
normalizes only client random, session-ID bytes and real key-exchange bytes; record
framing/lengths, ordering, SNI, GREASE, ALPN and key-share structure remain significant.
Matching JA3/JA4 alone is insufficient. Unsupported data and uninferable padding or
resumption policies fail rather than producing misleading recipes.

The [measured fixture](../examples/tls/README.md) is Bun **1.4.4 fetch, Linux x64**,
default experimental h2/h3 flags off: three fresh Bun and three uTLS initial records
matched at 1500 bytes, h1-only ALPN, 17 suites and MLKEM/X25519 shares, without GREASE,
ALPS, padding or residual structural differences. Separate local synthetic-trust
tests verified materialized TLS 1.2/1.3 handshakes. Capture commands stop at
ClientHello and are not complete handshakes or TLS-specific binary integration
evidence. Other Bun versions/APIs/options, SNI lengths, resumption, full HTTP/TCP
stack equivalence, live-provider compatibility and WAF/bot acceptance remain unverified.

## Model Model

Literal models are configured with nested `model` blocks:

```hcl
model "<name>" {}
```

Model attributes:

- `display_name`
- `upstream_name`
- `protocol` (required on `opencode-zen` and `opencode-go`, rejected elsewhere)
- `capabilities`

Semantics:

- the model block label is the proxy-visible model name
- `display_name` is optional metadata for humans
- `upstream_name` is optional and defaults to the model block label
- `capabilities` is optional; when omitted, the proxy derives default
  capabilities from the provider type

Using `upstream_name` avoids coupling the proxy-visible model name to the exact
string sent to the upstream provider.

Capability values:

- `chat`
- `responses`
- `embeddings`
- `images`
- `audio_transcriptions`
- `audio_speech`

Default capability behavior:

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

If `capabilities` is set on a model, it replaces the default capability set for
that model. The config validator rejects capability values that the provider
type cannot actually serve. On `opencode-zen` and `opencode-go` the omitted
default is protocol-aware (`chat` serves `chat`, `responses` serves
`responses`, `messages` serves `chat`, `responses` and `messages`, `gemini`
serves `chat` and `responses`), and any capability outside
the protocol-served set fails validation.

## Alias Model

Aliases are configured with one HCL label.

Intent:

- an alias is a virtual model exposed by the proxy
- it is not just a rename
- it can represent a load-balanced or failover-backed pool of concrete provider/model targets

Aliases are configured with one HCL label:

```hcl
alias "<name>" {}
```

Alias attributes:

- `algorithm`
- optional nested `session_affinity` block
- nested `target` blocks

Each `target` block contains:

- `provider`
- `model`

Example:

```hcl
alias "chat_default" {
  algorithm = "round_robin"

  session_affinity {
    headers = ["x-opencode-session", "x-claude-code-session-id"]
  }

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

The `session_affinity` block is optional; omitting it disables affinity and
keeps pure `algorithm` routing. When present with no `headers`, the proxy uses
a built-in default list covering opencode (`x-opencode-session`,
`x-session-affinity`, `x-session-id`), Claude Code
(`x-claude-code-session-id`), and Codex (`session-id`, `thread-id`,
`x-codex-window-id`, `x-client-request-id`) session headers. A custom
`headers` list overrides the defaults.

Aliases can serve any operation included in the intersection of their targets'
effective capabilities. Operators should only combine targets that are safe to
use interchangeably for the operations exposed through that alias.

When the proxy renders `GET /v1/models`, alias capability metadata is the
intersection of the effective capabilities of every target in the alias pool.
This avoids advertising `responses` or `embeddings` on an alias unless every
target behind it can actually serve that operation.

The `GET /v1/models` response should also expose human- and operator-friendly
metadata:

- direct provider-backed models include:
  - `display_name`
  - `provider_type`
  - effective `capabilities`
- aliases include:
  - effective `capabilities`
  - `alias_targets` summaries containing provider name, model name, and
    resolved display name for each target

## Load Balancing And Failure Policy

### Algorithms

Initial alias algorithms:

- `round_robin`
- `least_connections`

Algorithm values are lowercase machine-friendly enums.

### `round_robin`

Requests rotate across alias targets in process-local order.

### `least_connections`

The proxy selects the target with the fewest currently active in-flight
requests.

This is:

- per-process
- best-effort
- not coordinated across multiple proxy instances

### Session Affinity

An alias pool may pin sessions to a stable target for upstream prompt-cache
locality. The first non-empty header in the alias's configured precedence
selects the session key; the key hashes to a preferred pool target. Affinity
is a hint, never a guarantee: a cooling, unhealthy, or already-tried preferred
target falls back to normal `algorithm` selection, and retry failover proceeds
across the remaining pool exactly as without affinity. Requests without any
affinity header use normal selection directly.

This is:

- per-process and stateless (no session table, nothing to expire)
- best-effort
- not coordinated across multiple proxy instances

### Failure Handling

If the chosen alias target fails, the retry policy is:

- do retry another alias target on transport errors and timeouts
- do retry another alias target on upstream statuses listed in
  `retry_status_codes`; the default is `500`, `502`, `503`, and `504`
- configured retry statuses may be any status in the `400`-`599` range, so
  deployments can opt into retrying responses such as `429`
- do not retry on other upstream `4xx` request validation errors
- stop after each target in the alias pool has been tried at most once

This avoids hiding client request mistakes while still allowing basic failover
for transient upstream failures.

Retryable `4xx` statuses are an alias-routing decision only. They do not mark a
provider unhealthy; provider-health mutation remains tied to transport/upstream
request errors and upstream `5xx` responses.

### Upstream Retry Cooldown

Alias targets honor upstream retry advice (`retry-after-ms`, else
`Retry-After`) as cross-request cooldown advice. Any alias-target response
carrying valid advice records a deadline stored at observation time; later
alias requests exclude cooling targets (combined with already-tried targets
for both algorithms) until expiry, rechecked before dispatch without holding
state locks during I/O. Successes and non-retryable errors are returned
verbatim while recording advice for future selection; an uncommitted retryable
failure (per that alias's `retry_status_codes`) that newly cools the last
eligible target is discarded (body closed, lease released exactly once) and
becomes a proxy-generated JSON `429` immediately.

Identity is `(alias, provider, model)`, alias-local and shared across that
alias's operations; direct requests neither consult nor populate it. Effective
reload identity additionally includes resolved `base_url`, credential,
upstream model, and protocol. Parsing: valid positive-integer
`retry-after-ms` wins, otherwise `Retry-After` delay-seconds then HTTP-date;
case-insensitive names, first valid value wins, strict ASCII-digits format,
and zero/malformed/past/overflow values record nothing (no silent maximum,
only overflow protection). The synthetic response reuses the `429`
`upstream_rate_limited` error type with `Retry-After` (ceiling seconds, min 1)
and `retry-after-ms` (ceiling milliseconds, min 1) computed from the same
earliest remaining deadline at response time — the stored deadline uses the
original delay, the response uses `deadline - now` rounded up. It performs
zero upstream calls, leaves skipped targets out of upstream-attempt, selection,
retry, and usage attribution (client-facing status stays visible in HTTP
accounting/metrics), and never mutates provider health. A mixed pool of
cooling plus otherwise-unhealthy targets keeps the existing exhaustion path,
not synthetic `429`.

Cooldown state is runtime-owned and process-local: no Redis sharing,
persistence, new dashboard, or configuration surface. It is retained across
`SIGHUP` for fingerprint-unchanged targets (algorithm and `retry_status_codes`
changes do not invalidate), dropped for removed/changed/expired entries,
untouched by failed reloads, and isolated so old in-flight completions cannot
write to replacement identities. Another proxy process is never coordinated,
and requests admitted before advice arrives cannot be retroactively prevented.
Dispatch never sleeps.

Direct provider model requests do not fail over to a different provider or
model, because the client selected a specific target explicitly.

### Scoped Encrypted-Reasoning Policy

Optional unlabeled `encrypted_reasoning` blocks at root/provider/model/alias
scope retain sparse declaration presence separately from normalized values.
Direct precedence is model → provider → root → built-ins; alias resolution adds
an explicit alias first, otherwise uses the selected target's model/provider.
Missing blocks inherit; an empty block resets to passthrough true, mismatch
`fail`, built-in patterns. Any present block replaces wholesale: omitted
members never merge lower-layer values. Empty mismatch strings select fail;
omitted/empty pattern lists select built-ins. Nonempty patterns replace them,
are trimmed/lowercased, number at most 16, measure 4–256 normalized Go bytes
each, and must be unique case-insensitively. Disabled static providers validate too.

Base declared provider/model policies and pattern slices copy by value through
candidate builds, ordered/indexed catalogs and admitted snapshots. Root fallback
is never materialized as a local declaration. A child provider override cannot
outrank a copied model policy. Static existing-name model overlays may contain
reasoning, deferred transport, and fixed headers in any valid combination (one
of each, at least one total), with no new names or definition changes. Credentials
stay local; enabled/concrete/same-type base and no-chain rules remain. Deferred
base opt-ins remain non-inherited and retain their own eligibility constraints.

Managed providers/models store nullable sparse declarations: SQL NULL for
absence, `{}` for reset, objects preserving explicit false/empty members.
The additive migration does not rewrite old models. Pre-feature null-policy
derivative rows remain inert; a non-null invalid policy/active overlay rejects
startup/reload, as does a dangling overlay after base inventory changes.
Managed derivatives use only existing nested `models` entries with name+policy,
not flattened definitions, a new endpoint or an overlay map. Forbidden
definition/deferred keys reject by presence, including empty/null values.

Provider/alias PUT omission preserves exact local policy, null removes, and
objects replace wholesale. Alias null removal intentionally distinguishes
inheritance/per-target mode from an unchanged explicit sticky alias. Omitted or
null `models` preserves the complete local collection, while arrays replace it;
derivative `[]` clears overlays, not inherited inventory. Within replacement
arrays, omitted/null policy means no local declaration. A policy-bearing
concrete/derived transition requires an explicit array; credential-only PUT
rejects policy/model edits. Strict canonical reasoning/overlay keys, duplicate/
case-variant duplicate detection and read-only metadata rejection apply before
commit.

Provider/model admin views expose owner-local nullable declaration, normalized
effective policy, winning source and inherited-winner metadata; providers also
expose `models_inherited`. Provider effective metadata resolves only provider →
root → built-ins, not all its models. Derivative GET includes full inherited
inventory; writes send only sparse local overlays. An undeclared alias has null
effective policy, not the first pool member's policy. Reads use declaration-only
resolution without decrypting credentials merely to render metadata and describe
saved intent, not proof of activation. Existing RBAC/static visibility, durable-save
outcomes/headers and receiving-instance-only reload remain; root stays static.
Provider/model/alias web controls distinguish inherit, safe reset and sparse
custom declarations. Unchanged policy and model collections are omitted; member
edits retain other local members exactly, never copying effective metadata into
writes. Inherited model definitions stay read-only with local policy-only overlays.
Aliases without a local block show target-dependent context rather than an
invented pool-wide policy. All context is saved state, not an unsaved preview or
proof of runtime activation.

The HCL editor preserves omitted/no-op local intent, raw `env()` spelling and
supported comments; reset creates an empty block, removal inherits. Root policy
uses `configure upstream`, model flags use `name=value` within provider editing.
Only validated base inventory authorizes sparse derivative overlay creation.
Conversion supports all scopes and resolves environment expressions, but never
flattens inherited declarations into local blocks. Exact public HCL/example
fixtures assert declarations and effective policies in
`TestDocumentedEncryptedReasoning*`.

### Recovery And Stripping Boundary

Only public chat completions/Responses are applicable; native messages and other
operations are unchanged. With passthrough enabled and mismatch `strip_and_retry`,
recovery requires an ordinary non-streaming upstream 400, raw opaque markers,
successfully bounded decoded pattern matching and an actual changed rewrite.
Retry keeps provider, credential, endpoint, upstream model, protocol and context.
Immediate ordinary 400s to `stream: true` may qualify; established streams,
unrelated/non-400 errors, peer submit/poll/replay/control outcomes, canceled
contexts and exhausted execution budgets never authorize fresh recovery inference.
Definite terminal peer inference outcomes remain subject to the same gates.

Direct dispatch allows at most two inference attempts and neither fails over nor
consults/populates alias cooldowns. Alias dispatch has one extra recovery attempt
total (N normally attempted targets + at most 1), shared across all target policies.
An explicit alias keeps its stripped body across normal failover. Without an
alias block, every selected target starts from the immutable admitted/guardrailed
original body so a later passthrough override can still receive history.
Pre-stripping with passthrough false adds no recovery attempt and consumes no
allowance. Ordinary alias status/transport failover remains separate.

Reuse the existing stripping boundary: ordinary text/tool history survives,
but typed unsigned thinking/reasoning items and chat reasoning/reasoning_content
fields are also removed. Raw marker gating for recovery does not require every
removed item to carry its own signature; pre-stripping has no opaque-marker gate.
No universal plaintext-reasoning preservation, output decryption or guaranteed
reasoning continuity is promised. Policy reload is transactional: new admissions
use the activated snapshot; admitted requests/streams retain theirs; failed
candidates leave the old runtime active.

### Bounded Encrypted-Reasoning Inspection

Status, operation, passthrough/mismatch policy, raw request markers and the shared
recovery allowance gate inspection. A bounded decoded match is still insufficient
unless stripping changes the body.

Optional inspection supports gzip (including x-gzip), raw deflate, Brotli and zstd,
decoding Content-Encoding layers in reverse order. Repeated header fields are
combined in order, with a 256-byte budget including joining commas and at most
four comma-separated entries (including identity/empty entries). Metadata and
unsupported encodings are rejected before decoder construction. Each decoded
layer must fit in 1 MiB. Reader-based codecs read at most limit-plus-one bytes,
reject overflow and propagate decoder/trailer errors rather than inspecting a
truncated prefix.

Zstd uses one low-memory decoder, a 1 MiB maximum window, a 1 MiB maximum decoded
size and `WithDecodeAllCapLimit` with a fixed 1 MiB output buffer. These options
bound allocation before expansion for advertised sizes, unknown-size frames and
concatenated frames; post-decode slicing is insufficient. The memory option is
not a total-heap ceiling: bounded decoder/block bookkeeping adds overhead, and
each of the at-most-four layers may allocate its own bounded buffer. The fixed
output reservation also applies to small valid zstd responses. This deliberately
favors predictable per-inspection allocation over minimizing small-response cost.

Failed inspection returns the original body plus an explicit failure flag, so
literal mismatch text in rejected compressed bytes cannot trigger a retry. Neither
successful inspection nor failure mutates the upstream body or headers. A rejected
inspection skips only this optional mismatch retry; configured alias status-code
failover and cooldown behavior still apply. Uncompressed response scanning retains
its existing 64 KiB prefix limit.

## Provider Adapter Model

The proxy uses provider adapters behind the OpenAI-compatible frontend.

Each adapter is responsible for:

- building provider-specific HTTP requests
- injecting auth headers
- mapping the proxy model selection to the upstream model identifier
- translating provider-specific success payloads
- translating provider-specific error payloads
- translating streaming event formats when needed

Adapter categories:

- near pass-through adapters for `openai` and `openai-compatible`
- translation adapters for provider-native APIs such as `anthropic` and `gemini`

### Fixed Upstream Headers

`upstream_headers` is a static-only string map attribute at root, provider,
model, and alias scope. Config loading checks map pairs before HCL evaluation or
JSON decoding can coerce values or collapse duplicate names. Disabled
declarations are included. The candidate catalog validates both individual
maps and target-specific effective sets: up to 32 names and 16 KiB of
name/value bytes, with a 128-byte name and 4096-byte value maximum. Proxy-owned
names and applicable adapter-owned names are rejected. An empty explicit map
and an absent map are distinct declarations but have the same merge behavior.

After route authorization, inference resolves individual names case-insensitively
from alias (if any) → model (if any) → provider → root → permitted caller
values. Static model-ID passthrough has no model overlay. The resolver pins the
root map to the same immutable snapshot as target and alias declarations.
Failover recomputes the target layers and cannot copy a previous target's
values. Same-target reasoning recovery reuses the resolved values. Successful
`SIGHUP` swaps all four scopes together for new admissions; rejected candidates
and later attempts in admitted requests keep the old snapshot.

Ordinary and bounded receiver inference share outbound header preparation.
Adapter headers remain authoritative; fixed values fill their own names before
generic caller forwarding and are sent once. Before logging, the proxy masks
applied values in a cloned upstream-request header snapshot, without changing
the upstream request. This does not scrub upstream logs or echoed response
headers or bodies. Operators must trust each destination that can receive a map,
including any fallback of a root or alias declaration. Dedicated credentials
and origin-bound redirects retain their existing controls.

Static derivation copies no base provider/model maps, including in model indexes.
It may declare local provider and existing-name model maps. Managed providers
never receive any fixed headers (including System, derivatives of static bases,
or targets of static aliases). Managed aliases cannot contribute overrides to
static targets. Database/admin/dashboard surfaces do not store or expose the
map, and workspace authorization is unchanged. Probes, discovery, device
requests and outgoing peer HTTP controls/submit metadata never send fixed values;
a receiver applies just its local scopes on eligible local inference.

Conversion validates header declarations in both parsed formats before object
conversion and emits attributes in either format, with the usual secret-bearing
`env()` expansion. The HCL editor keeps raw map expressions on retained scopes
without adding edit flags or putting those expressions into review previews.
`TestDocumentedFixedUpstreamHeaders` loads the exact public examples in both
formats.

## Streaming Behavior

The current API supports streaming chat completions and streaming responses.

Streaming rules:

- the public API uses OpenAI-compatible SSE framing
- upstream provider streaming formats are translated into OpenAI-compatible event streams when needed
- the proxy should flush chunks promptly and avoid buffering the full stream in memory
- if an upstream stream fails after partial output, the client receives a terminated stream rather than a synthetic full JSON response

## Peer Deferred Transport v1

This is the delivered contract for [long-wait upstream resilience](tasks/20261114-104925-long-wait-upstream-resilience.md).
An explicitly configured caller submits one chat-completions job to an executor
and retrieves bounded finite polls. The ordinary client never sees peer envelopes,
receipts, cursors, or private headers. This extension is separate from provider
capabilities; it is not Batch or Responses background-mode compatibility.

Operator-facing documentation includes
[validated two-role configurations](../website/docs/configuration.md#peer-deferred-transport-v1),
the [versioned API/schema](../website/docs/api-reference.md#peer-deferred-transport-v1),
and [deployment, deadlines and diagnostics](../website/docs/operations.md#peer-deferred-transport-v1).
`TestDocumentedDeferredConfigurations` loads the exact full configuration code
blocks with non-secret environment values, including conversion and inline loading.

| Boundary         | v1 contract                                                                                                                                                |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Caller           | Static `openai-compatible` model with local `deferred_transport`, or its provider's local compatibility default; chat completions only, JSON and SSE       |
| Executor         | Static provider-only `deferred_receiver` and chat-capable models through the existing adapter; ordinary calls remain ordinary                              |
| Other operations | Keep ordinary transport, even on a caller-opted-in model; no synchronous fallback for opted-in chat                                                        |
| Caller aliases   | Ordinary/deferred targets may mix; acceptance or indeterminate acceptance pins that attempt to its peer                                                    |
| Executor aliases | Every configured target must be receiver-opted-in, chat-capable, and have no caller opt-in; reject mixed pools before selection, never filter/reorder them |
| Streaming        | Keep the original `stream` choice and exact body bytes after existing adapter processing; no synthetic SSE IDs, events, heartbeats, or `[DONE]`            |
| Deployment       | One executing process; all controls must reach it. No persistence, replica failover, restart recovery, or exactly-once external inference/billing          |

### Configuration And Shared Types

`config.Runtime.Deferred` has type `config.Deferred`.
`config.Model.DeferredTransport` stores a local caller opt-in;
`config.Provider.DeferredTransport` stores a local compatibility default, and
`config.Provider.DeferredReceiver` remains provider-only. All are pointers to the
corresponding types below. Root/block presence enables the feature; `Enabled`
is derived on root policy, not an HCL caller/receiver attribute. Omitted blocks
are nil.

```go
type Deferred struct {
    Enabled bool
    MaxJobs, MaxRunning, MaxAdmissions, MaxEntries int
    MaxMemoryBytes, MaxRequestBytes, MaxResultBytes, MaxWorkBytes int64
    PerOwnerJobs, PerOwnerRunning, MaxControlInflight int
    ExecutionTimeout, Retention, ControlTimeout, FinalizationTimeout time.Duration
}
type DeferredTransport struct {
    ControlTimeout, MaxWait, PollInterval time.Duration
    MaxControlCalls, MaxControlRetries int
}
type DeferredReceiver struct {
    ExecutionTimeout time.Duration
    MaxResultBytes int64
}
```

Durations are HCL/JSON duration strings, bytes/counts integer attributes. All
declared values must be positive except `max_control_retries`, which permits zero.

| Block                | Attribute              | Default             | Inclusive range / rule                                                     |
| -------------------- | ---------------------- | ------------------- | -------------------------------------------------------------------------- |
| `deferred`           | `max_jobs`             | 64                  | 1–4096; accepted/retained jobs and outstanding finalization ownership      |
|                      | `max_running`          | 8                   | 1–256, at most `max_jobs`; preparation reserves a running slot             |
|                      | `max_admissions`       | 4                   | 1–64; bounded submit readers/preparations                                  |
|                      | `max_entries`          | 256                 | `max_jobs`–65536; includes preparing/rejected records and tombstones       |
|                      | `max_memory_bytes`     | 268435456 (256 MiB) | 16 MiB–4 GiB; checked `int64` accounting, including reservations           |
|                      | `max_request_bytes`    | 1048576 (1 MiB)     | 1 KiB–8 MiB; decoded inference input, not base64 wire size                 |
|                      | `max_result_bytes`     | 8388608 (8 MiB)     | 1 KiB–32 MiB; retained output and buffered upstream body ceiling           |
|                      | `max_work_bytes`       | 67108864 (64 MiB)   | 4–256 MiB per admitted job; temporary work reservation                     |
|                      | `per_owner_jobs`       | 8                   | 1–`max_jobs`                                                               |
|                      | `per_owner_running`    | 2                   | 1–`max_running`                                                            |
|                      | `max_control_inflight` | 16                  | 4–128; two slots reserved for deletion                                     |
|                      | `execution_timeout`    | `"10m"`             | 1s–1h                                                                      |
|                      | `retention`            | `"2m"`              | 10s–1h; terminal retention, not renewed by reads                           |
|                      | `control_timeout`      | `"5s"`              | 100ms–30s; headers, body read, and write                                   |
|                      | `finalization_timeout` | `"5s"`              | 100ms–30s; completion deadline from terminal sealing, including queue wait |
| `deferred_transport` | `control_timeout`      | `"5s"`              | 100ms–30s                                                                  |
|                      | `max_wait`             | `"15m"`             | 1s–2h; starts before capability discovery                                  |
|                      | `poll_interval`        | `"250ms"`           | 50ms–5s                                                                    |
|                      | `max_control_calls`    | 4096                | 4–65536; discovery, submit, and retrieval calls combined                   |
|                      | `max_control_retries`  | 8                   | 0–32 failed-call retries total, not per poll                               |
| `deferred_receiver`  | `execution_timeout`    | Root value          | May narrow, never increase root value                                      |
|                      | `max_result_bytes`     | Root value          | May narrow, never increase root value                                      |

Validate enough memory for fixed metadata/control allowances, one maximum input,
one maximum output, one work reservation, and submit decoding scratch. Configured
concurrency is an upper bound; memory may admit fewer simultaneous jobs.

Caller blocks require configured `api_key`/`api_key_ref`. Both opt-ins exclude
`forward_authorization` and are validated even on disabled providers. A receiver
cannot coexist with any model caller setting or provider caller default on that
provider. A model opt-in requires that model to support chat; compatibility
defaults and receivers retain the at-least-one-chat-model rule. Root enablement
requires `auth.mode = "bearer_static"`; receiver blocks require that root block.
Executor aliases use the minimum execution/output limits of their target pool.
Receiver eligibility is additive, never a requirement that ordinary calls defer.

`EffectiveDeferredTransport(Provider, Model)` returns an independent copy of the
model's local caller options when present, otherwise the provider's local
compatibility default, otherwise nil. An empty or partial model block replaces
the whole provider block; omitted fields use standard caller defaults, never
provider values. This avoids hidden cross-model policy merging. Existing
provider-level configs remain supported, not silently ignored. There is no
caller `enabled`/opt-out flag: to mix ordinary and deferred models, remove the
provider default and copy the desired policy into each opted-in model.
Direct dispatch and each resolved alias attempt use this lookup; non-chat
operations still use ordinary adapter paths.

Static derivatives inherit model definitions but clear base provider and model
caller opt-ins and receiver opt-ins/limits in both ordered/indexed model views.
They may declare a local provider compatibility default or provider receiver,
or local existing-name model overlays containing `deferred_transport`,
`encrypted_reasoning`, and/or `upstream_headers`. Reasoning declarations, unlike
deferred opt-ins and fixed maps, are inherited by value as described above.
New model names, empty/duplicate overlays and definition fields are rejected by
declaration presence, including explicit empty/null/default values.
`HasCallerDeferredTransport` inspects provider storage and both model collections
for validation, receiver and managed guards. Catalog clones independently copy
caller options across all model views and effective lookups. Managed declarations,
including nested models and null/empty/case-variant fields on provider or
credential updates, fail before commit; managed derivatives cannot extend a base
carrying any caller or receiver opt-in.

HCL, JSON, conversion, and inline configuration support these three unlabeled
blocks. Existing CLI edits preserve them and supported `env()` spelling; v1 adds
no interactive/scripted creation flags or writable managed/web form fields.
Inference user-agent, TLS profile, proxy, credentials, and ordinary redirect
policies otherwise retain their existing contracts. Discovery/health never submit
jobs. Reject and defensively strip case-insensitive `X-Aiproxy-Deferred` and the
entire `X-Aiproxy-Deferred-` namespace from generic forwarding and inference header bags.

### Wire Schema And Routing

`internal/deferred` owns neutral wire/store types; it must not import `provider`
or `httpapi`. JSON field names below are authoritative. Optional fields use
`omitempty`; timestamps are Unix milliseconds, durations integer milliseconds,
byte cursors canonical unsigned decimal strings (no signs/leading zeros except
`"0"`). Reject unknown/duplicate envelope fields and checked numeric overflow.

```go
const (
    Protocol = "aiproxy-deferred"
    Version = 1
    Prefix = "/_internal/deferred/v1"
    MediaType = "application/vnd.aiproxy.deferred+json"
    SubmitWindow = 30 * time.Second
    MaxReadBytes = 64 << 10
    MaxControlBodyBytes = 128 << 10
    MaxMetadataBytes = 16 << 10
    MaxErrorBytes = 1 << 10
    MaxSubmitTokenBytes = 512
    ControlScratchBytes = 512 << 10
    ResultSlabBytes = 32 << 10
)
type State string
type OutcomeKind string
type Acceptance string
type Envelope struct {
    Protocol string `json:"protocol"`
    Version int `json:"version"`
}
type Limits struct {
    RequestBytes int64 `json:"request_bytes"`
    ResultBytes int64 `json:"result_bytes"`
    ExecutionTimeoutMS int64 `json:"execution_timeout_ms"`
    RetentionMS int64 `json:"retention_ms"`
    ControlTimeoutMS int64 `json:"control_timeout_ms"`
    FinalizationTimeoutMS int64 `json:"finalization_timeout_ms"`
    ReadBytes int `json:"read_bytes"`
}
type Capability struct {
    Envelope
    Generation string `json:"generation"`
    PublicModel string `json:"public_model"`
    SubmitToken string `json:"submit_token"`
    SubmitUntilMS int64 `json:"submit_until_ms"`
    Limits Limits `json:"limits"`
    PollAfterMS int64 `json:"poll_after_ms"`
}
type SubmitRequest struct {
    Envelope
    Generation string `json:"generation"`
    SubmitToken string `json:"submit_token"`
    AttemptKey string `json:"attempt_key"`
    Headers http.Header `json:"headers"`
    Body []byte `json:"body"`
}
type Receipt struct {
    Envelope
    Generation string `json:"generation"`
    ID string `json:"id"`
    PublicModel string `json:"public_model"`
    AttemptKey string `json:"attempt_key"`
    ScopeDigest string `json:"scope_digest"`
    Fingerprint string `json:"fingerprint"`
    State State `json:"state"`
    ExecutionDeadlineMS int64 `json:"execution_deadline_ms"`
    DedupUntilMS int64 `json:"dedup_until_ms"`
    PollAfterMS int64 `json:"poll_after_ms"`
    Replayed bool `json:"replayed"`
}
type RetryAdvice struct {
    ObservedAtMS int64 `json:"observed_at_ms"`
    DeadlineMS int64 `json:"deadline_ms"`
    RemainingMS int64 `json:"remaining_ms"`
}
type ResponseHead struct {
    StatusCode int `json:"status_code"`
    Headers http.Header `json:"headers"`
    Streaming bool `json:"streaming"`
    Retry *RetryAdvice `json:"retry,omitempty"`
}
type Usage struct {
    PromptTokens int64 `json:"prompt_tokens"`
    CompletionTokens int64 `json:"completion_tokens"`
    TotalTokens int64 `json:"total_tokens"`
    CachedTokens int64 `json:"cached_tokens"`
    CacheCreationTokens int64 `json:"cache_creation_tokens"`
    CacheReadTokens int64 `json:"cache_read_tokens"`
}
type ErrorDetail struct {
    Type string `json:"type"`
    Message string `json:"message"`
    BlockID string `json:"block_id,omitempty"`
}
type Outcome struct {
    Kind OutcomeKind `json:"kind"`
    Usage Usage `json:"usage"`
    Error *ErrorDetail `json:"error,omitempty"`
}
type JobInfo struct {
    Receipt
    Response *ResponseHead `json:"response,omitempty"`
    Outcome *Outcome `json:"outcome,omitempty"`
    AvailableBytes uint64 `json:"available_bytes,string"`
    RetainUntilMS int64 `json:"retain_until_ms,omitempty"`
}
type ResultManifest struct {
    JobInfo
    BodySHA256 string `json:"body_sha256"`
}
type ReadFrame struct {
    JobInfo
    Cursor uint64 `json:"cursor,string"`
    NextCursor uint64 `json:"next_cursor,string"`
    Data []byte `json:"data"`
    Done bool `json:"done"`
}
type ControlError struct {
    Envelope
    Error ErrorDetail `json:"error"`
    Acceptance Acceptance `json:"acceptance"`
    PollAfterMS int64 `json:"poll_after_ms,omitempty"`
}
```

`Body`/`Data` are non-null standard JSON base64 byte strings; empty data is `""`.
`ResponseHead` uses existing hop-by-hop filtering and non-JSON error normalization,
additionally stripping private headers; final status is 200–599. Usage is
nonnegative observed usage only, never estimated. The submit header bag is the
normal caller adapter's model-rewritten request metadata (`Accept`, chosen
user-agent, configured forwarded headers), never credentials/cookies/hop-by-hop
headers. Its content type is `application/json`. Generation/job IDs are
canonical base64url encodings of 16 cryptographically random bytes. Caller attempt
keys contain 22–64 base64url characters and are generated with at least 128 random
bits. Scope/fingerprint/body hashes are lowercase SHA-256 hex. Public models are
at most 512 bytes; owner ID/tenant at most 256 bytes each. Header bags have at most
64 case-insensitively distinct names, 128 values total, and 4096 bytes/value;
aggregate serialized non-data metadata is at most 16 KiB and error text at most
1 KiB. Validate head metadata with space for the worst terminal outcome before
publishing it; later errors must not require changing the already published head.

Every recognized response carries `Content-Type: application/vnd.aiproxy.deferred+json`,
`X-Aiproxy-Deferred-Version: 1`, `Cache-Control: private, no-store`,
`Pragma: no-cache`, and `Vary: Authorization`; empty `204` responses still carry
the marker/cache headers. Controls send bearer authentication and the version
header; job controls also send `X-Aiproxy-Deferred-Generation`. Recognition requires
the dedicated path, marker, and matching envelope/version/identity, not just `202`.
Validate a positive capability for the configured model before any submit.
Missing/wrong-version capabilities cause zero submits; an ordinary provider `202`
is never an acknowledgment. An unrecognized submit reply is indeterminate, not
permission to fall back or start another attempt.

For caller `base_url`, remove one terminal `/v1` path segment, then append `Prefix`:
`https://peer.example/mount/v1` becomes
`https://peer.example/mount/_internal/deferred/v1`. Require no query, fragment,
dot segments, or encoded path separators. The executor routes the unmounted prefix;
an external mount must strip its prefix. Derive control URLs locally; any submit
`Location` must exactly match the expected origin, mount, and job path.
All caller control redirects are forbidden, including same-origin redirects.

| Method / suffix under `Prefix`                      | Control response                                                                                        |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `GET /capabilities?model=<public-model>`            | `200 Capability` after current auth/model/receiver eligibility; no inference quota charge               |
| `POST /submit`                                      | `202 Receipt` only after bounded admission and scheduling, or accepted dedup replay                     |
| `GET /jobs/{id}`                                    | `200 JobInfo`                                                                                           |
| `GET /jobs/{id}/result`                             | `202 JobInfo` while active; `200 ResultManifest` when terminal; body comes only from finite reads       |
| `GET /jobs/{id}/read?cursor=<offset>&limit=<bytes>` | `200 ReadFrame`, immediate snapshot; required cursor, optional limit defaults to 64 KiB, range 1–64 KiB |
| `DELETE /jobs/{id}`                                 | `204`, cancel-if-running and release; repeat known release is also `204`                                |

Intercept all private paths before UI fallback. Unsupported methods return
`405`/`Allow`; wrong versions `426 unsupported_deferred_version`. These and other
errors use `ControlError`, with acceptance `not_accepted`, `accepted`, or
`indeterminate`. A later auth/control failure never downgrades an already accepted
or indeterminate logical attempt to `not_accepted`.

### State, Ownership, And Replay

```text
preparing (internal) --reject
    `--commit--> running --> headers_ready --> completed
                    `-----------------------> failed/cancelled
active --DELETE--> cancellation + released tombstone
terminal --DELETE/retention--> released/expired tombstone
```

There is no execution queue. The state/terminal outcome table is authoritative:

| State                      | `Outcome.Kind`      | Meaning / ordinary caller response before commitment                                                    |
| -------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------- |
| `running`                  | Absent              | No selected response yet; pending reads return empty data                                               |
| `headers_ready`            | Absent              | Final selected adapter head and available bytes, never an intermediate alias attempt                    |
| `completed`                | `response`          | Complete adapter result, including provider HTTP errors; required head, original normalized status/body |
| `failed`                   | `upstream_error`    | Known transport/translation/native-stream failure; `502 upstream_error` before commitment               |
| `failed`                   | `invalid_request`   | Adapter rejection; `400 invalid_request` or `unsupported_operation`                                     |
| `failed`                   | `execution_timeout` | Fixed job deadline; `504 deferred_execution_timeout`                                                    |
| `failed`                   | `limit_exceeded`    | Input/work/result/metadata failure; `502 deferred_limit_exceeded`, never truncated success              |
| `cancelled`                | `cancelled`         | Local cancellation, not proof external work/billing stopped; `502 deferred_cancelled` if observable     |
| Released/expired tombstone | Not a result        | `410`; no retained body/head                                                                            |

A failed streaming job may retain its exact prefix and error outcome. Terminal
manifests hash those final retained bytes, including the empty body.

| Condition                                                   | Control status/type                                                               |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Invalid envelope/body/policy                                | `400`; oversized decoded input `413 request_too_large`                            |
| Current authentication / admitted-model authorization fails | `401 auth_failed` / `403 forbidden`; disclose no result                           |
| Unknown or different-owner ID                               | `404 job_unavailable`, including unknown deletes                                  |
| Protected release / expiry                                  | `410 job_released` / `410 job_expired`                                            |
| Old generation / absent expired submit scope                | `410 generation_mismatch` / `410 submit_scope_expired`; zero dispatch             |
| Conflicting qualified attempt / preparation still running   | `409 attempt_conflict` / `409 submission_in_progress`                             |
| Owner admission / control pressure                          | `429 deferred_owner_limit` / `429 deferred_control_limited`                       |
| Global admission saturation / disabled new admission        | `503 deferred_saturated` / `404 deferred_disabled`                                |
| Existing ordinary admission rejection                       | Preserve its status/error type/block ID; do not classify it as a provider outcome |

`Owner{Kind, ID, Tenant, Workspace string}` is internal, never a wire identity.
New capabilities and submissions use the workspace-aware serving check. An
accepted job is bound to the admitted workspace by its owner (for static
clients that workspace is System). Every control and accepted replay checks
that owner using current activated auth and checks the admitted public model
against the current allowlist. Never re-resolve or select its target using the
current catalog; this permits authorized draining after catalog removal.
Revocation does not undo work.

| Identity                               | Ownership / control rule                                                                                                                                    |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Static bearer                          | `Kind="static"`, ID=named client, Tenant=declared tenant, Workspace empty; rotation retains ownership but rejects the old token; name reuse reuses identity |
| Dynamic inbound key                    | `Kind="key"`, ID=canonical key UUID, Workspace=canonical workspace UUID (including zero for System), Tenant empty; replacement keys are different owners    |
| Anonymous / dashboard-admin JWT        | No admission/control access; only ordinary inference authentication is accepted                                                                             |
| Different owner / current model denial | No result disclosure or deletion; expiry/deadline remains cleanup backstop                                                                                  |
| Shared peer credential                 | Identifies the caller proxy, not end users behind it; identity headers are untrusted                                                                        |

The store owns a random process generation and 256-bit HMAC key. Capability issues
a stateless signed 30-second submission ticket binding version, generation,
owner/model digests, random scope nonce, expiry, and all advertised limits.
Dedup identity is `(generation, SHA256(ticket), owner, attempt_key)`. Fingerprint
the fixed operation, model, exact decoded body, and canonical header bag using
length-prefixed components; sort lowercase header names, retain value order.
Do not fingerprint mutable catalog credentials or post-guardrail output.

Under one admission lock, same fingerprint replays the accepted receipt, conflict
fails, and preparing duplicates return `submission_in_progress`. Only an absent
entry with a valid, unexpired ticket and current enablement/policy can reserve work.
Replay never reruns rate/quota/guardrails. Cache preparation rejection through the
submission window. Protect accepted records/tombstones through fixed
`dedup_until = submit_until + execution_timeout + retention + finalization_timeout`;
never evict them early to admit another job. Existing accepted entries may replay
after ticket expiry; absent expired scopes and old generations never dispatch.

The caller keeps one generation/ticket/key/prepared request once submit begins.
A lost reply retries only that qualified submit; never refresh its scope or key.
Restart may leave external work/billing but loses in-memory evidence. Without a
tombstone report unavailable, not an invented expired/deleted classification.

### Delivery, Retry, And Accounting

Read captures state/head/outcome/tail and at most one bounded byte slice atomically.
`next_cursor = cursor + len(decoded_data)`; cursor beyond the captured tail is
`400 invalid_cursor`. `done` requires terminal state and reaching its final byte;
transport EOF or an empty pending frame is not completion. Finish the bounded HTTP
body, decode/validate the entire frame and identity, then deliver bytes and advance
the cursor. Discard incomplete transfers and retry the unchanged cursor. A failed
downstream write terminates that client response; it cannot reconnect as a session.
Unary delivery accumulates at most the result ceiling and waits for a complete
manifest; streaming returns an ordinary `provider.Result` once its head is known,
then reads the same retained bytes incrementally. After commitment, errors terminate
the stream through existing finalizers, never splice another inference.

Control timeout is the minimum of caller configuration, advertised receiver bound,
and remaining overall wait. Polls never wait for generation. Empty-poll delay is
the greater of configured `poll_interval` and peer advice clamped to 50ms–2s.
Transient transport/transfer errors and control `429`/`503` may retry within both
call/retry budgets, using full-jitter exponential backoff from 100ms capped at 2s.
Other control errors fail closed. Control `Retry-After` is bounded poll advice,
never model cooldown. Reserve one separate, deadline-bound best-effort delete on
cancellation or successful delivery, independent of the canceled request context.

Control admission uses fixed global 100/s burst 200 and owner 20/s burst 40
buckets, with at most four non-delete calls per owner and one per logical caller
job. Delete has its own two slots, global 8/s burst 16 and owner 2/s burst 4 buckets.
Bound owner tables by `max_entries`; reclaim idle, job-free buckets after one minute,
reject new owners on table saturation rather than reset live rate limits by eviction.
Enforce private-handler read/write deadlines, not contexts alone; provide
`statusRecorder.Unwrap() http.ResponseWriter` for `http.ResponseController`.

| Outcome                                                                                   | Alias retry / health / cooldown                                                   |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Definite terminal provider HTTP/transport outcome, before client commitment               | Existing configured inference retry/health rules; direct requests never fail over |
| Peer negotiation, admission/control pressure or failure                                   | No inference retry, provider-health mutation, or model cooldown                   |
| Accepted/indeterminate retrieval loss, expiry, overflow, execution/caller-wait exhaustion | No fresh submit or alias target; explicit lost/indeterminate/limit/timeout error  |
| After client commitment                                                                   | Retrieve only the same job/cursor; no new inference                               |

Add `provider.Request.DeferredTransport *config.DeferredTransport` and
`ExecutionLimits *provider.ExecutionLimits` (nil preserves ordinary paths).
`ExecutionLimits` has `RequestBytes, ResponseBytes, SnapshotBytes int64`,
`SSELineBytes, SSEEventBytes, SSEDataLines, JSONDepth, JSONTokens int`, and
`Work deferred.ByteBudget`; `ByteBudget.Reserve(int64) (release func(), err error)`
meters temporary ownership before allocation.
`provider.Result.Origin` distinguishes inference from peer control, and
`RetryDeadline time.Time` preserves retry timing. Typed
`provider.DeferredControlError{Code string; Acceptance deferred.Acceptance; Err error}`
must bypass generic alias/encrypted-reasoning retries, cooldown parsing, and health.
`deferred.Acceptance` is a string type with the three wire values above.
Known admission rejections return ordinary error objects without protocol fields;
capability/version mismatch maps to `502 deferred_protocol_error`;
unavailable accepted work maps to `502 deferred_request_lost`, unacknowledged
uncertainty to `502 deferred_submit_indeterminate`, exhausted control recovery to
`502 deferred_control_error`, and overall wait to `504 deferred_wait_timeout`.

Capture model retry advice once at upstream-header observation, store its deadline,
and sample remaining delay in each response. The caller fixes a local deadline
from control request start plus remaining delay, retaining the earliest observation;
never parse original retry headers again or restart their duration on replay.
Original filtered inference headers remain distinct from private polling advice.

Reuse shared admission exactly once (auth, rate, body/model validation, resolution,
quota, capability, guardrails), preserving rewrites and identity. Validate JSON
object, one required model string, and zero/one boolean `stream` before accepting;
retain other request fields. Provider-specific adapter rejections
may still become retained `400` outcomes. Record one inference completion/known
usage at the receiver and one client completion at the caller; polls, replay, and
`202` are control traffic, not inference successes. Payload completion preserves
guardrail redaction/capture limits and contains inference bodies, not private
envelopes/credentials. Correlate IDs in logs, never metric labels; normalize routes
and use bounded admission/state/bytes/cancellation/expiry/control-failure labels.

### Memory And Lifecycle Obligations

The app owns `*deferred.Store` across reloads. Reserve job/running/owner/dedup
capacity, full output allowance, input ownership, work allowance, and finalization
credit before committing; `202` means scheduling succeeded, not inference success.
Admission uses the bounded control context; committed execution uses an app-owned
deadline context independent of the submit connection. Keep only a minimal synthetic
inference request, bounded body/header/identity data, and its runtime lease, never
the submitting response writer, HTTP body, or request context.
Bound submit scratch before reading/decoding base64; wire input cannot exceed the
8 MiB hard input ceiling after base64 expansion plus metadata. Apply current input
policy only to new admission after dedup lookup so smaller reload limits do not
misclassify accepted replays. Replays still consume bounded control/ingress capacity.

All feature-owned allocations/reservations share the root memory budget: input
and redacted/rewritten/snapshot copies, buffered provider responses, parser objects,
slab capacity, encoded/decoded frames, readers, and queued completion records.
Account capacity, not just length; releasing a map entry does not release memory
still owned by a reader/worker. Reserve 512 KiB/control slot, 64 KiB/job metadata,
4 KiB/dedup entry and 1 KiB/owner bucket. Results use 32 KiB
slabs, never a growing monolithic replay buffer. A read copies at most 64 KiB into
its reserved scratch rather than pinning an entire deleted result.

Deferred execution alone requires input/output/structural limits and work
preallocation: JSON depth 64/tokens 16384; SSE line 256 KiB/event 1 MiB/data lines
1024; control metadata depth 8/tokens 2048. Guard before buffering, decoding,
translation/encoding, joins, and outgoing snapshot copies, not after an oversized
allocation or final store append. Buffered upstream bodies obey the effective
result ceiling. Optional passthrough usage observation may stop inspecting oversized
events without changing delivered bytes; required translated parsing fails explicitly.
Limit snapshots to permitted capture prefixes (none when logging is off);
`payload_log.max_body_bytes = 0` is still bounded by effective request/result
ceilings. Keep normal adapter paths unchanged. No comprehensive adapter-schema
rewrite is required.
The budget bounds live feature ownership/reservations, not total Go heap/RSS or
ordinary HTTP connections/configuration; structural limits also bound bookkeeping.

On growth failure, seal failed output, cancel/close its source, and finalize once;
never silently evict active work or return a truncated success. Delete seals/revokes
future appends promptly, releases data, and leaves dedup protection while local
source cleanup finishes. Execution deadline starts at commit; retention starts at
terminal sealing. Polls renew neither. Abandoned work is bounded by execution plus
retention, regardless of whether a delete arrives.

Snapshot dependencies and acquire `RuntimeResources.Acquire() (release func(), ok bool)`
under the handler dependency lock. Accepted work keeps its selected catalog,
credentials, endpoint, transports, and completion resources. Reference-count shared
health/payload resources across runtime generations; retire only after the last
lease, including pending finalization. Terminal storage does not retain full runtime
snapshots after finalization. Failed reload leaves jobs/resources untouched.

Caller model policy reloads through the same activated catalog. New requests use
the new effective model options, peer and credentials. Admitted caller jobs and
streams retain the resolved model's original options and transport/credential
snapshot through delivery and best-effort cleanup; removal or movement of a model
opt-in cannot trigger ordinary fallback or another alias attempt.

Valid root removal also removes receiver declarations. It disables capability/new
admission but retains the last resource/control policy for draining: authenticated
existing status/read/result/delete
and protected submit replay still work, even if provider opt-ins disappeared.
They use current auth/model authorization; anonymous auth never grants ownership.
New admission rechecks enablement at commit. Per-job deadlines/limits remain frozen;
reject reductions of global/owner capacities below live reservations, never evict
jobs to satisfy a reload. Admission and dependency activation must serialize the
final capacity validation/publication; failed activation cannot mutate store policy.
Re-enablement validates against remaining ownership.

Finalization uses two app-owned workers and at most `max_jobs` outstanding records,
with credit reserved on admission and snapshots still memory-accounted. Publish
known in-memory completion once; remote health/quota/payload work has a context
deadline from terminal completion plus `finalization_timeout`, including queue wait.
Expired/failed remote persistence is reported, not retried into duplicate accounting.
There is no goroutine-per-timeout workaround. Existing local filesystem payload I/O
has **no hard cancellation guarantee**; a blocked local call may occupy a bounded
worker/resource lease and apply admission backpressure, not spawn more workers.

Shutdown closes admission and cancels sources before waiting for handlers/jobs and
completion workers within the app's existing shutdown budget (default 10s). Close
shared resources only after owners release them; report incomplete cleanup rather
than falsely freeing live accounting. The local OS-I/O assumption still applies.
Provider header timeouts, client cancellation, caller listener write deadlines,
and intermediaries elsewhere in the chain remain limits: v1 removes silent
long-lived HTTP only from the caller–executor leg.

### Delivered Diagnostics

`internal/observability/deferred.go` exports the bounded-label counters
`aiproxy_deferred_admissions_total{outcome}`,
`aiproxy_deferred_controls_total{route,outcome}` and
`aiproxy_deferred_delivery_errors_total{route}`. Store-backed series are
`aiproxy_deferred_jobs{state}`, `aiproxy_deferred_bytes{kind}`,
`aiproxy_deferred_ownership{kind}`, `aiproxy_deferred_enabled`,
`aiproxy_deferred_cancellations_total`, `aiproxy_deferred_expirations_total` and
`aiproxy_deferred_finalization_failures_total`. The bytes gauge includes overlapping
aggregate `reserved` and available-data `retained` categories, not independently
additive heap measurements. IDs/owners/tickets/credentials are never labels.

Controls may appear in bounded-route access/diagnostic logs, but payload entries
and completion accounting describe inference, not envelopes, frames or `202`
successes. Retained job bytes remain inference data, separate from optional
payload-log redaction. Receiver inference completion and caller client completion
must not be summed as two external executions. Operational series/labels and
failure interpretation are documented in
[peer diagnostics](../website/docs/operations.md#peer-diagnostics-and-metrics).

## Credential Resolution

Provider credentials are configured per provider.

Exactly one of these must be set:

- `api_key`
- `api_key_ref`

`github-copilot` is the exception: it declares `credential_ref { path?, name }`
instead and rejects `api_key`/`api_key_ref` (`credential_ref` is rejected on
all other types). `credential_ref` points at a sidecar written by
`aiproxy login github-copilot` (`<secrets-dir>/copilot-<name>.json`); `path`
defaults to the shared secrets path. The token resolves at config load, so a
missing/expired credential fails startup/reload with a re-login hint rather
than failing on first request.

### `api_key`

Inline string value, typically sourced from environment substitution:

```hcl
api_key = env("OPENAI_API_KEY")
```

### `api_key_ref`

Nested block with:

- `path`
- `key`

Example:

```hcl
api_key_ref {
  path = "~/.config/aiproxy/keys.json"
  key  = "openai"
}
```

`path` defaults to a secure user-scoped location:

1. `$XDG_CONFIG_HOME/aiproxy/keys.json` when `XDG_CONFIG_HOME` is set
2. `~/.config/aiproxy/keys.json` otherwise

The JSON file is expected to be a flat object mapping string keys to string API
keys.

Example:

```json
{
  "openai": "sk-...",
  "anthropic": "sk-ant-...",
  "localai": "secret"
}
```

Credential lookup should happen during config load so invalid references fail
startup rather than failing on first request.

## Error Handling

The proxy should normalize errors into OpenAI-compatible error responses where
possible.

Typical cases:

- unknown model name
- unknown alias name
- alias with no healthy targets
- invalid client auth
- invalid config
- unsupported provider type
- upstream provider auth failure
- upstream validation failure
- upstream transport timeout
- translation failure

Rules:

- config errors fail startup
- unknown model or alias returns a client-visible `4xx` error
- provider auth failures are surfaced as upstream errors, not rewritten as local auth failures
- transient alias target failures may trigger retry to another alias target
- proxy-generated errors should include a request ID for debugging

## Config Model

Configuration uses Alloy-like labeled HCL blocks.

Recommended block types:

- `listener "http" "public"`
- `auth "main"`
- `provider "<type>" "<name>"`
- `alias "<name>"`

### Example Config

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

auth "main" {
  mode = "bearer_static"

  client "local-dev" {
    token = env("AIPROXY_CLIENT_LOCAL_DEV_TOKEN")
  }
}

provider "openai" "openai" {
  display_name = "OpenAI"
  api_key      = env("OPENAI_API_KEY")

  model "gpt-4o-mini" {
    display_name = "GPT-4o mini"
  }

  model "gpt-4.1" {
    display_name = "GPT-4.1"
  }
}

provider "anthropic" "anthropic" {
  display_name = "Anthropic"
  api_key_ref {
    key = "anthropic"
  }

  model "claude-sonnet" {
    display_name = "Claude Sonnet"
    upstream_name = "claude-sonnet-4-20250514"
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
    model    = "gpt-4o-mini"
  }

  target {
    provider = "anthropic"
    model    = "claude-sonnet"
  }
}

alias "chat_fallback" {
  algorithm = "least_connections"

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

### Config Semantics

- `display_name` is descriptive only
- `base_url` is required only for `openai-compatible`; `opencode-zen`,
  `opencode-go`, `github-copilot`, `zenmux`, and `openrouter` default to their service prefixes and accept `base_url` only
  as a transport override that never changes service selection
- `base_url` must be an absolute `https` URL for remote upstreams; `http` is
  allowed only for loopback hosts such as `localhost`, `127.0.0.1`, or `::1`.
  A provider may set `allow_insecure_base_url = true` to accept a non-loopback
  `http` base_url explicitly (cleartext transport, intended for trusted
  in-cluster services such as same-namespace Kubernetes upstreams); `https`
  remains always allowed and non-http(s) schemes, userinfo, and non-absolute
  URLs stay rejected regardless of the flag
- `api_key_ref.path` is optional because it has a secure default
- `upstream_header_timeout` accepts a positive duration at root or provider scope; provider values override root values, and the default is 90 seconds
- `user_agent` accepts a 1-256 printable ASCII override at root or provider scope; provider values override the root value, and the default is `aiproxy/<version>`
- `forward_user_agent` enables inbound `User-Agent` forwarding at root or provider scope; it is effective when set at either level, with no per-provider opt-out when the root enables it
- `tls_client_hello` is provider-only, defaults to native Go TLS, and is independent
  of `user_agent`; `custom` requires a cached static JSON recipe referenced by
  `tls_client_hello_spec_file`, with no local declarations on static derivatives
- the upstream header timeout limits only the wait for response headers, not JSON or streaming response bodies after headers arrive
- aliases reference provider and model names without extra ref prefixes

### Upstream Redirect Policy

Inference client construction and CLI upstream model discovery share
`internal/upstreamhttp.CheckRedirect`. It compares each redirect with the original
request's origin: scheme, case-insensitive hostname, and effective port (HTTP 80,
HTTPS 443 when omitted). It permits at most 10 same-origin follow-up requests;
cross-origin redirects, including downgrades, fail before destination I/O. This
boundary protects all headers, including `x-api-key`, `x-goog-api-key`, bearer
tokens and configured custom forwarded headers, as well as replayable request
bodies. Go's default sensitive-header stripping does not protect custom headers
or port-only origin changes.

Provider execution and health probes additionally use `upstreamhttp.Do`, which
copies the HTTP client before installing this policy, including on fallback and
injected clients. The transport, connection pool, timeout and cookie jar are
retained; a caller's stricter redirect callback still runs for permitted origins.
Shared clients are never mutated. Probe origin means the initial resolved health
URL, including an explicitly configured absolute health URL.

Policy violations return errors rather than `http.ErrUseLastResponse`, so a
blocked 3xx cannot enter a translated success handler. Existing transport-error
handling returns a generic `502 upstream_error` for direct inference, permits
configured alias failover, and reports a discovery error in the CLI. Operators
must configure the final `base_url` instead of relying on cross-origin redirects.
Same-origin redirects retain Go's method/body semantics (301/302/303 can become
GET; 307/308 preserve replayable bodies). The policy changes neither pooled
transports nor header timeouts or post-header stream lifetimes. OAuth device
login retains its separate, stricter refusal of every redirect.

## Validation Rules

The config loader should validate:

- duplicate provider names
- duplicate alias names
- invalid provider type values
- invalid alias algorithm values
- provider names that are not lowercase
- alias names that are not lowercase
- provider or alias names containing spaces or `/`
- provider name `alias`, which is reserved for `alias/<alias-name>` routing
- model names that are not lowercase, contain spaces, or contain empty `/`
  segments; slash-containing model names are valid when each segment is valid
- `openai-compatible` providers missing `base_url`
- malformed provider `base_url` values, and non-loopback `http` base URLs
- `opencode-zen` or `opencode-go` models missing `protocol`, using an unknown
  protocol, using `gemini` on `opencode-go`, or declaring a capability the
  protocol does not serve; `protocol` on any other provider type
- providers with both `api_key` and `api_key_ref`
- `github-copilot` providers with `api_key`/`api_key_ref`, missing
  `credential_ref.name`, or `credential_ref` on any other provider type
- `protocol` on any non-OpenCode provider type
- malformed, zero, or negative `upstream_header_timeout` values
- empty/wrong-case/unknown TLS ClientHello selectors, root or local derived TLS
  declarations, irrelevant spec-file declarations, or missing/unreadable/invalid
  custom recipes; these checks apply to disabled providers too
- active providers with no resolved credential, including an empty
  `api_key = env("...")`; missing or empty credentials fail validation unless
  `enabled = false` is declared explicitly
- `api_key_ref` blocks missing `key`
- `api_key_ref` JSON files that do not exist or do not contain the requested key
- providers without any literal models or eligible static `model_passthrough` rules
- invalid model-ID passthrough rules, grants or provider placements
- duplicate model names within a provider
- aliases without any targets
- alias targets pointing to unknown providers
- alias targets pointing to unknown models
- `ingress_guardrails` with an unknown mode, out-of-range `max_text_bytes`
  or `max_strings`, or duplicate blocks

The service should fail startup on invalid config.

Providers default to enabled. To intentionally disable a provider, declare
`enabled = false`; disabled providers are still structurally validated (name,
type, base URL, models, capabilities, TLS profiles) but do not require a usable credential.
The disabled state is reported explicitly in startup logs and dashboard
snapshots rather than inferred from missing secret state.

## Ingress Secret Guardrails

Inbound `POST /v1/chat/completions`, `POST /v1/responses` and
`POST /v1/messages` requests can be
scanned for suspected secrets before any provider call when the optional
`ingress_guardrails` block is enabled. The scanner reuses the embedded
Gitleaks default rule set as a pinned Go module behind the small
`internal/guardrails` interface (complete-clean, findings, and
incomplete/error outcomes). Standard logs, metrics, and generated client errors
receive only bounded safe metadata (outcome, rule IDs, counts, reason); opt-in
quarantine snippets remain behind the authenticated operator surface.

- Coverage is decoded text: chat message content (string and text parts),
  tool-call arguments (plus one JSON-decoded level for stringified
  arguments), tool results, and responses instructions/input items. JSON keys,
  unknown fields, images, audio, embeddings, attachments, encoded blobs,
  multipart bodies, response bodies, and SSE streams are out of scope and are
  never asserted clean for those bytes.
- `mode = "block"` (default) rejects flagged scans with
  `400 secret_blocked` and unscannable required scans with
  `400 scan_incomplete`, with zero upstream I/O (no adapter call, retries,
  cooldowns, health updates, or upstream usage). `mode = "audit"` forwards
  without blocking and records the outcome; complete approved redact decisions
  can still rewrite the forwarded body. `gitleaks:allow` never suppresses a
  finding; cancellation and bound overruns are visible `incomplete`
  outcomes, never clean scans.
- `max_text_bytes` (default 65536, 1024..32MiB) and `max_strings` (default 512, 1..16384) bound the
  per-request work; clean 64 KiB scans average about 11 ms on the reference
  host while full 32 MiB bodies take tens of seconds, so the cap is the latency
  budget. Scanning runs synchronously in the request goroutine against one
  immutable shared detector per policy generation.
- While enabled, covered-operation request bodies are omitted from both
  payload-log request sides by default, on success, blocked, and early-rejected
  paths. `logging.payload_log.redact_guardrail_bodies` explicitly opts into
  masked original-request bodies; the upstream side remains a faithful record
  of what was sent, including literal allowed/audit findings. Redaction decodes
  JSON and embedded tool arguments, preserves numbers, and safely encodes
  placeholders. Incomplete captures, missing matches, colliding rewritten keys,
  or more than 128 nesting levels omit both sides rather than retaining a
  potentially unmasked body. Response capture is unchanged (response scanning
  is deferred). Standard logs, metrics, and generated client errors never carry
  finding text.
- Fingerprint exceptions apply independently of quarantine retention and payload
  logging. Only a complete capture can clear findings through allow/redact
  decisions; exact-cap captures remain complete if no findings were dropped.
  Redaction uses full request-local secrets, not truncated quarantine snippets.
  Unsafe exception rewrites fail closed in block mode and keep audit forwarding
  unchanged. Config editing preserves declared true/false logging opt-ins.
- Policy compiles at startup (failure fails startup) and rebuilds before
  publication on `SIGHUP` (failure rejects the reload with the active policy
  intact). Custom detector rules and rule subsets remain out of scope; use the
  full default rule set or leave the block disabled.

## Observability And Security

The proxy should provide logs, metrics, and traces, but default to protecting
prompt and credential data.

Defaults:

- never log API keys or client bearer tokens
- redact or omit prompt and response bodies from standard logs
- emit request IDs for correlation
- record per-provider latency and error-rate metrics
- record alias target selection counts
- record active in-flight request counts for `least_connections`

Initial `/metrics` coverage includes:

- inbound HTTP request counts by method/path/status
- inbound HTTP request latency by method/path/status
- inbound HTTP request body size histograms by method/path
- outbound HTTP response body size histograms by method/path/status
- streaming response counts by method/path/status
- streaming response duration by method/path/status
- proxy-generated HTTP error counts by method/path/status/error_type
- provider selection counts
- alias retry counts
- alias in-flight request gauges by target
- auth mode startup state
- build version info
- provider counts by type and active/disabled state
- alias counts by algorithm
- skipped-provider state
- provider health state
- readiness state
- readiness reason state
- upstream response body size histograms by operation/provider/outcome
- ingress guardrail scan counts by operation/mode/outcome
  (`clean`, `flagged`, `incomplete`; labels stay bounded)
- upstream request counts by operation/provider/outcome
- upstream request latency by operation/provider/outcome
- provider health backend error counts
- provider health fallback counts by operation and reason

`GET /metrics` is served on the same listener as the proxy API but is gated by
a dedicated metrics bearer token declared in a `metrics { token = ... }` block.
The token is checked independently of API auth client tokens; an empty or
missing token is rejected at config validation so metrics are never exposed
without a dedicated credential. Metric output can include tenant, client,
provider, model, and alias labels, so the token must be shared only with
trusted scrapers. HTTP route labels are a closed set of stable endpoint names,
with unknown dashboard-internal paths reported as
`/_internal/dashboard/unknown`.

The interactive `aiproxy dashboard` command and the
`/_internal/dashboard/{snapshot,logs}` endpoints share the metrics-token-less
listener. Listener addresses are TCP bind addresses in `host:port` form, not
URLs. The dashboard command is local-only: it derives a loopback plain-HTTP URL
from wildcard or loopback binds, refuses concrete non-loopback hosts, and uses a
dashboard bearer token for every RPC. Remote dashboard support requires a future
explicit transport design. Repeated invalid dashboard tokens are rate limited
with `429` and a `Retry-After` header so the bearer surface cannot be
brute-forced from the listener.

Every dashboard route (snapshot, logs, payload list/detail, block list/take-once
capture, and exception decision) uses one operator gate before reading data or
writing decisions. The dashboard secret grants global operator access. With an
admin store, a verified JWT must resolve to an active stored system administrator;
workspace membership and the selected workspace do not scope or authorize
these global surfaces. The shared admin claims boundary resolves the JWT subject
by user ID and replaces role/email claims with current stored values, so admin
routes and `/me` agree with dashboard authorization after promotion, demotion,
disablement, deletion, or email changes. Valid non-operators receive `403`;
unverifiable identities use the existing throttled authentication-failure path.
The browser waits for server status before choosing how to authenticate. With
multi-tenancy enabled it checks `/me` before enabling global queries and
navigation, and uses the account session exclusively, even if a dashboard token
is persisted. Without multi-tenancy it uses only the dashboard token. Direct
links and server denials show mode-appropriate access and recovery guidance.

### Browser authentication lifetime

The shell and all workspace resource hooks share one selection rule: an
authorized saved ID wins, otherwise global administrators prefer the System
flag and tenant users prefer an authorized non-System workspace. A tenant with
only explicit System membership may read there but never gains a tenant write
target or System administration from that membership. Selection waits for both
the current account and workspace list; failure or no authorized choice cannot
be interpreted as an unfiltered inventory query.

Provider/alias/key and device-credential services require an explicit workspace
context containing the chosen ID and authentication/session epochs. They pin
the workspace header and reject stale/unresolved contexts before HTTP I/O;
the ambient persisted ID is never injected into unrelated account/global queries.
Forms, confirmations, rotations and recovery reads retain their original context.
Credential-dialog membership/team queries stop rather than reissuing for a stale
workspace after a transition. Pickers and management actions retain workspace
roles and use only the destination workspace's inventory.

The browser has a process-local, monotonically increasing authentication generation.
Explicit account installation (password login, OIDC callback, or direct replacement),
session clearing, dashboard-token changes, and workspace selection advance it.
All sensitive query hooks append this non-secret generation to their existing keys;
tokens never appear in query keys. The shared query boundary synchronously cancels
and removes sensitive queries, including inactive cached results, on a transition.
The public admin status query is independent. Query clients are weakly referenced,
and obsolete mutation-cache entries are removed as well.

Admin and dashboard HTTP clients capture the generation synchronously with the
request's credentials and share a generation-scoped abort signal. They reject stale
successes and errors before parsing or retrying; query completion also checks the
generation, even for transports that ignore cancellation. The generation-keyed app
and dialog provider discard local detail views, forms, and one-time credential
results. Workspace creation callbacks recheck the generation after asynchronous
dialog/refetch work before selecting a workspace. Account replacement clears
the persisted workspace selection before the new account's catalog is loaded.

A separate account-session epoch owns refresh work. Concurrent `401` responses share
one refresh, and late `401`s for an already-replaced access token retry with the
current token. Only refresh of the still-current session can rotate credentials
without changing the data generation, preserving its cached data and workspace.
Refresh failure clears that session; late success/failure from a previous session
cannot install credentials, clear a replacement account, or retry as that account.
Login results use the same session-ownership check. The OIDC callback consumes its
fragment once, including under React Strict Mode.

Logout clears local account/workspace/dashboard credentials immediately and
revokes the captured refresh token separately; a delayed revocation result cannot
clear a later login. Dashboard-token validation uses the candidate credential
without installing it first, committing only a valid response for the current
generation. Failure never restores an earlier token, and sign-out invalidates
validation even when the stored token is already empty.

These lifetimes are per loaded browser tab; cross-tab storage-event synchronization
is not implemented. Cancellation prevents obsolete results from being published in
the UI; it cannot undo a mutation already admitted by the server. Refresh/login/token
verification responses remain guarded even when their network work finishes after
a transition. Browser authorization is presentation logic; server-side stored
authority remains the access-control boundary.

## CLI Design

The service is a single binary named `aiproxy`.

Recommended commands:

- `aiproxy serve --config /etc/aiproxy/config.hcl`
- `aiproxy validate --config /etc/aiproxy/config.hcl`
- `aiproxy login github-copilot --client-id <id> --credential <name>`
- `aiproxy models --provider <name> --upstream`
- `aiproxy version`

Linux also supports `aiproxy serve -d`, `aiproxy status`, `aiproxy stop`, and
`aiproxy restart` for daemon lifecycle management. On non-Linux platforms,
foreground `serve` remains supported but daemon lifecycle commands return
`daemon lifecycle is unsupported on this platform`.

Optional future commands:

- `aiproxy print-example-config`

### Upstream Model Discovery

`aiproxy models --provider <name> --upstream` retrieves a complete listing before
printing display names and configured/not-in-config annotations. All provider
listing readers share these fixed per-invocation limits:

| Budget                     | Inclusive maximum |
| -------------------------- | ----------------: |
| Response pages             |               100 |
| Model entries across pages |            10,000 |
| Each response body         |             8 MiB |
| Aggregate response bodies  |            32 MiB |
| Whole listing duration     |         2 minutes |

The existing 8 MiB page allowance accommodates rich model metadata; 32 MiB bounds
aggregate metadata processing, and 10,000 entries/100 pages allow substantial
catalog growth while bounding retained output, cursor history, and network calls.
Entries count before filtering blank IDs and include duplicates. Body bytes count
JSON, whitespace, and metadata as delivered by Go's HTTP response reader (after
automatic HTTP gzip decompression when applicable). These are resource budgets,
not a process-wide heap limit. Reads stop at the smaller of the page allowance and
remaining aggregate allowance, plus one byte to distinguish an exact boundary
from overflow. Oversized success and error bodies fail explicitly.

The two-minute context covers the entire traversal, including body reads; it is
not reset per page. An earlier caller deadline/cancellation or the existing
per-request timeout (provider `upstream_header_timeout`, default 30 seconds for CLI
listing) can stop retrieval sooner. Fixed internal constants avoid adding public
configuration for malformed or impractically large catalogs. Operators encountering
a limit should check the provider endpoint/catalog or its pagination implementation.

Anthropic and Gemini cursors are query-escaped opaque values. Any repeated cursor,
including a multi-page cycle, is an error. Anthropic `has_more = true` requires a
nonempty page and a nonempty `last_id` matching the final returned entry; a terminal
page may still contain `last_id`. Gemini permits empty pages with a next-page token,
which still consume page/byte/time budgets; an absent or empty token is terminal.
At an exact page/aggregate limit, a terminal page succeeds but further continuation
fails before another request. Every response body is closed before the next page
or return. Any failure discards accumulated models and reports incomplete discovery;
the CLI never prints a partial model list. Provider authentication, User-Agent,
OpenCode session headers, and the shared same-origin redirect policy still apply
on every request. These limits do not change the proxy-owned `GET /v1/models`.
Copilot accepts both a `data` object and a raw model array, including empty
catalogs, with identical byte and entry limits.

### Configuration Conversion Publication

`aiproxy convert [target-file]` resolves `env()` values into literals, including
secrets, then validates the converted HCL/JSON before any destination write.
`-` emits the validated payload to stdout and propagates write errors.

On Linux and macOS, file output uses `internal/filestore` with `Secret: true`, file mode `0600`, and
parent-directory mode `0700` (subject to umask, existing directories unchanged).
The shared staging path writes a same-directory temporary regular file, enforces
the exact file mode, syncs, and closes it before publication. Destination checks
use `Lstat` to reject live/dangling symlinks and non-regular files. With `--force`,
`WriteFile` publishes via rename, replacing the old inode instead of truncating
it. Without force, `CreateFile` publishes via a hard link to the staged inode,
then removes the temporary name and syncs the directory. The link is the atomic
create-if-absent boundary: a competing destination created after validation is
never overwritten. No stat-then-write, placeholder file, process-local lock, or
non-atomic fallback is used; filesystems without hard-link support return errors.

File conversion on Windows (and other unsupported OS targets) fails before
staging or creating parent directories. Go's Windows chmod only toggles the
read-only attribute, not owner-only ACLs, and its rename API does not guarantee
atomic replacement. The CLI therefore does not claim the POSIX publication
contract there. Validated stdout conversion remains available on every platform;
users can save that output through an external tool with suitable permissions.

Validation, staging, and failed rename/link operations preserve the previous
destination. After successful publication, cleanup or directory-sync errors may
leave the complete new file present; these are not rollback transactions.
Cleanup, directory-sync and confirmation-output failures explicitly report that
publication succeeded.
Temporary-file cleanup is attempted on failure; a cleanup failure may retain a
private staged file. As with existing filestore consumers, these operations use
normal parent-directory traversal and do not establish a filesystem sandbox.
The existing replacement and multi-file recovery contracts remain unchanged.

## Deployment Model

The service is packaged as a Docker image that runs the CLI.

Recommended container behavior:

- expose the proxy on `:8080`
- mount config at `/etc/aiproxy/config.hcl`
- pass client tokens and provider secrets via environment variables or the key file
- mount the key file read-only when `api_key_ref` is used

Recommended image approach:

- multi-stage Docker build
- static or near-static Go binary
- minimal runtime image with CA certificates

The Helm chart denies ingress when no peers are configured, rather than emitting
an empty `from` allow rule. Its optional relay can contact the same-release API
only when `networkPolicy.relay.allowApiUpstream` is explicitly enabled (default
false), with matching narrow relay-egress and API-ingress rules on the configured
API port. The opt-in never exposes relay ingress, and disabled components do not
gain connectivity. Template-only policy tests use dependency-free temporary
charts; `make helm-test` requires Helm and asserts policy scopes without OCI
downloads or claiming live CNI verification.

## Recommended Package Layout

```text
cmd/aiproxy/
internal/app/
internal/config/
internal/auth/
internal/httpapi/
internal/requestctx/
internal/modelresolver/
internal/alias/
internal/provider/
internal/provider/openai/
internal/provider/openaicompat/
internal/provider/anthropic/
internal/provider/gemini/
internal/stream/
internal/observability/
```

## Historical Implementation Plan

The milestone list below is historical and no longer defines the current public
contract.

### Milestone 1

- CLI scaffold
- HCL config parsing and validation
- inbound auth modes:
  - `none`
  - `bearer_static`
- direct provider/model resolution
- alias resolution with `round_robin`
- `POST /v1/chat/completions`
- non-streaming chat responses
- streaming chat responses
- OpenAI and `openai-compatible` adapters
- logs, health, readiness, basic metrics

### Milestone 2

- `least_connections` alias selection
- transient-failure retry across alias targets
- stronger streaming robustness
- more metrics and integration tests

### Later Phase

- anthropic embeddings if a viable provider-native mapping exists
- translated-provider image and audio APIs
- external billing/invoicing and quota systems
- per-client policy
- broader provider catalog

## Testing Strategy

### Unit Tests

- config parsing and validation
- provider/model name parsing
- alias target selection
- retry policy
- credential resolution from env and key file
- adapter request translation
- adapter response translation
- streaming event translation

### Stub-Backed End-To-End Tests

Run against in-process provider stubs using `httptest` servers:

- health and readiness endpoints
- direct `openai/<model>` chat completion
- `alias/<name>` routing through configured upstream targets
- `POST /v1/embeddings`
- `POST /v1/responses`

These tests exercise the full proxy request path without depending on external
provider accounts or sandbox containers.

### Hermetic Binary Integration Tests

The normal CI suite includes hermetic binary-level integration tests that build
`dist/aiproxy`, start the binary with temporary local configuration and upstream
stubs, and exercise listener, readiness, reload, auth, metrics, streaming,
derived-provider routing, and alias retry behavior without paid provider
credentials.

Real-provider sandbox tests remain separate and optional.

### Documentation Contract Checks

`make docs-contract` checks the marked public endpoint/provider and provider
capability tables in README, this design document, the website docs, and
AGENTS.md. Markdown-only pull requests run the same check through the `Docs
Contract` workflow so high-drift contract tables cannot change in only one
location.

## Deferred Features

The following are intentionally out of scope for the current public contract:

- anthropic embeddings
- translated-provider image endpoints
- translated-provider audio endpoints
- external billing / invoicing systems and quotas

## Provider Health

The proxy maintains dynamic provider health state in-process and shares it
across requests and aliases.

Transient transport failures, upstream request errors, and upstream `5xx`
responses mark a provider temporarily unhealthy for alias routing and readiness
decisions. Configured retryable `4xx` statuses can cause an alias to try another
target, but they do not mutate provider health.

Provider health state is not coordinated across multiple proxy instances.

An optional `provider_health` block may configure Redis-backed transient health
state sharing across instances:

- `redis_url`
- optional `key_prefix`
- optional `cooldown`
- optional `cache_ttl` (default 30s), bounding how long a stale local cache
  entry is reused for routing and readiness when the Redis backend becomes
  unreadable

When `redis_url` is configured and a Redis health read fails, routing,
readiness, and dashboard snapshots fall back to the bounded in-process cache
and fail open only when no fresh cache entry exists. Both the backend error
and the fallback reason are recorded as Prometheus metrics so degraded mode is
observable.

## Reload Behavior

The server supports in-process config reload on `SIGHUP`.

Reload currently rebuilds and swaps:

- inbound auth configuration
- provider/model catalog
- static model-ID passthrough rules and grants in the same admission snapshot
- alias routing state
- root/provider/model/alias fixed upstream headers in the same admission snapshot
- root and provider upstream header timeouts
- provider TLS ClientHello profiles and custom recipe contents
- access-log enablement
- payload-log configuration
- metrics configuration
- provider-health configuration
- readiness and startup inventory metrics

Reload does not replace the active listener socket.

Runtime construction and reload separate resource preparation from activation.
Preparation loads and validates the catalog and custom TLS recipes, prepares
profile-aware transport generations and probe clients, opens candidate payload
sinks, compiles guardrails, loads the exception file, and validates quarantine policy.
Reload publishes a required dashboard-token file only after these steps succeed,
as the final fallible preparation step. Until then, the active health catalog,
probe manager, routing dependencies, and config inventory remain in use. A corrupt
or unreadable exception file, sink initialization failure, or token persistence
failure rejects the candidate without starting its probes or stopping live probes.

Each preparation attempt owns only newly acquired resources. Failure cleanup
closes candidate MongoDB and disk payload sinks and health backends; failed initial
Build also closes its database store. Cleanup preserves the preparation error and
joins any close errors. Reused active sinks and health trackers are borrowed, so
rollback never closes them. Sink constructors retain responsibility for partial
acquisition (for example, a disk sink opened before MongoDB initialization fails).
Preparation may create directories or perform sink initialization/retention work;
these external side effects are not filesystem/database transactions.

After preparation succeeds, activation updates health/probe membership and
publishes handler dependencies and runtime fields, then closes replaced resources.
Build starts probes only after construction has no remaining fallible steps.
Unchanged routing state, health trackers, payload sinks and probe schedules retain
their existing reuse rules. A canceled probe's result is discarded so a retired
probe cannot publish its cancellation as a failure over the replacement's health.
Probe status, metrics and tracker publication hold the manager lock through the
complete update, serializing replacement with already-started backend writes.
Consequently replacement and status reads may wait for a health-backend write;
they cannot overtake it and then be overwritten by the retired probe.
Successful publication still uses the existing request-snapshot lifecycle; it
does not drain already-admitted requests or make all shared metrics and probe
observations switch in one atomic operation. Normal app shutdown owns resources
transferred by successful construction or reload.

The following config changes still require a full restart:

- listener address changes
- listener timeout changes
- logging level changes
- enabling the dashboard after startup

## Appendix: Open Questions And Rejected Alternatives

### Open Questions

- `GET /v1/models` now returns both direct provider-backed models and aliases in one list, including capability metadata, display names, provider types, and alias target summaries. Should a later revision also expose raw upstream model identifiers in that response?
- Should future capability declarations remain an optional narrowing mechanism, or eventually become required for every configured model?
- Should later auth work remain simple static bearer tokens, or grow into tenant-aware policy and quotas?
- Should provider key files be re-read on each request for easy secret rotation, or only at startup for predictability?

### Rejected Or Deferred Alternatives

#### Free-form object arrays for models and alias pools

Rejected.

Reason:

- nested HCL blocks fit the existing repo style better
- nested blocks validate more cleanly
- two-label blocks keep provider type and provider name explicit

#### Public provider-native endpoint passthrough

Rejected for the current public contract.

Reason:

- it weakens the value of a consistent OpenAI-compatible frontend
- it complicates auth, logging, and routing behavior
- it encourages provider-specific client coupling

#### Global least-connections balancing across all instances

Rejected for the current public contract.

Reason:

- it requires shared state or a control plane
- it adds operational complexity that is not necessary for the first release

The chosen design keeps `least_connections` process-local.

#### Silent fallback for direct provider/model requests

Rejected.

Reason:

- if a client asks for `openai/gpt-4.1`, it should either get that target or a clear error
- failing over to a different provider or model would be surprising and hard to debug

The chosen design allows fallback only for alias-based requests.

## Final Current Decisions

- the public API is OpenAI-compatible
- the current endpoint/provider support matrix is the one listed in API Surface
- direct model names use `<provider-name>/<model-name>`
- alias names use `alias/<alias-name>`
- provider name `alias` is reserved, and direct model resolution uses the first
  `/`, so provider model names may contain `/` when each segment is valid
- HCL uses two-label `provider "<type>" "<name>"` blocks
- `openai-compatible` requires `base_url`; `opencode-zen` and `opencode-go`
  default to their service prefixes with `base_url` as an optional transport
  override, and every OpenCode model declares a required `protocol`
- providers normally declare exactly one of `api_key` or `api_key_ref`;
  missing or empty credentials fail validation unless `enabled = false` is
  declared explicitly or the provider type is `opencode-zen` (keyless upstream
  access sends no `Authorization` header); `github-copilot` declares
  `credential_ref` instead and resolves its device-flow sidecar at load
- `api_key_ref.path` defaults to `$XDG_CONFIG_HOME/aiproxy/keys.json` and falls back to `~/.config/aiproxy/keys.json`
- provider-only TLS ClientHello profiles default to native Go TLS; bundled Chrome
  133/Safari 16.0 are opt-in, and strict custom recipe files are static-config-only
- aliases support `round_robin` and `least_connections`
- alias retry happens for transport errors, timeouts, and configured
  `retry_status_codes` in the `400`-`599` range
- direct provider/model requests do not fall back to different targets
- streaming chat completions and responses are part of the current supported API

## Database serving convergence

Catalog and key revisions are durable transactional PostgreSQL trigger counters.
Monotonic before/after reads reject mixed snapshots; candidates recheck revisions
before publication. Polling every two seconds closes missed-event gaps without
distributed acknowledgements. Read-start timestamps bound stale admission to
30 seconds even when reconciliation or activation takes longer. Catalog failure
never certifies freshness, while independent key publication applies revocation
and invalidates owner quota caches without changing immutable identities.
Resource leases preserve admitted requests, streams and deferred drains.
Trusted HCL inference does not depend on database freshness. Management sessions
retain live DB authorization rather than borrowing serving freshness. This assumes
a coherent writable PostgreSQL primary and intact triggers, not read-replica lag,
split brain, suspended-process or clock-jump safety. File policy rollout, distributed
spending reservations and peer-job failover remain separate concerns.
