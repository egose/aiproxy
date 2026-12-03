# Support Model-Specific GitHub Copilot Endpoints

Created: 2026-12-03 11:01:57 local time

## Objective

Let operators see which endpoints Copilot advertises for each upstream model and opt individual aiproxy models into the native endpoints the proxy can serve. Prioritize Responses; evaluate Messages independently because it has a different wire and header contract.

Reuse the existing `model.capabilities` list for opt-in. Omitted or empty will still default to `["chat"]` in file and database configs; `["responses"]` will enable Responses alone, and `["chat", "responses"]` will enable both when the model supports them. No new `protocol` field is needed. Select the upstream path from the client's requested operation after checking the model's capabilities. Model vendor and ID are insufficient to determine endpoint support.

Scope: native inference POSTs with JSON or SSE. Automatic catalog sync, origin discovery, cross-protocol translation or fallback, model-ID passthrough expansion, other operations and Responses lifecycle APIs are out of scope. Credential provisioning and existing `base_url` behavior, including explicit overrides, are preserved.

## Evidence and limits

- The [pinned OpenCode client](https://github.com/anomalyco/opencode/blob/b5bb6baeda3a3a4db474207282bed20e92e0d25d/packages/core/src/github-copilot/models.ts#L220-L252) selects different wire formats on the same Copilot gateway using each model's optional `supported_endpoints`. The [pinned VS Code Copilot service](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/node/shared/copilotApiService.ts#L561-L590) corroborates native Messages and Responses. The earlier assumption that Copilot serves every model through Chat Completions was incorrect. These sources show client behavior; they do not establish which endpoints a particular account, OAuth client ID or Business origin can use.
- At aiproxy revision `32bc313`, `providerTypePolicies` in `internal/config/capabilities.go` permits only `chat` for Copilot, and `doGitHubCopilot` in `internal/provider/githubcopilot.go` is hardwired to `/chat/completions`. `listGitHubCopilotModels` in `cmd/aiproxy/models_upstream.go` discards endpoint metadata, so operators cannot tell from `aiproxy models --upstream` whether a listed model advertises chat. `GET /v1/models` reports local serving capabilities via `internal/httpapi/models.go`.
- The [original chat-first implementation](20260907-022659-github-copilot-device-flow.md) is covered by mock tests. [COPILOT-LIVE-01](20260927-102347-copilot-live-compatibility.md#task-copilot-live-01-establish-real-client-and-account-compatibility) tracks live chat and credential eligibility separately and remains deferred. This plan used local source/test review and public client source; no authenticated catalog or inference calls, builds, or test suites were run. In particular, the endpoint set for `gpt-6.1-terra` under the user's account is unknown.

| Public aiproxy operation    | Upstream path relative to the configured Copilot base | Model capability |
| --------------------------- | ----------------------------------------------------- | ---------------- |
| `POST /v1/chat/completions` | `/chat/completions` (existing)                        | `chat`           |
| `POST /v1/responses`        | `/responses` (candidate)                              | `responses`      |
| `POST /v1/messages`         | `/v1/messages` (candidate)                            | `messages`       |

## Tasks

Execution: run the tasks sequentially with separate subagents. The implementation request is being carried out at mock-only scope for evidenced operations; it does not authorize live Copilot calls. Verify each handoff before starting the next task.

Database preflight: at base `32bc313`, from `<repo-root>` with a disposable loopback PostgreSQL 17.12 test database, `go test -p 1 -count=1 ./internal/store ./internal/dbmerge ./internal/httpapi ./internal/app -run 'Copilot|ProviderTypes'` passed.

### Task COPILOT-OPS-01: Show advertised endpoints in upstream model listing

Status: completed

Kind: improvement

Priority: P1 — gives operators an immediate way to diagnose an endpoint mismatch.

Dependencies: none.

Primary ownership: `cmd/aiproxy/models_upstream.go`, `cmd/aiproxy/models.go`, their Copilot discovery tests and the provider docs.

Finding: `listGitHubCopilotModels` retains only ID and display name, and `runModelsUpstream` only annotates whether the ID is configured locally. A listed model can still lack the operation the client uses.

Requirements:

1. Show all recognized values from Copilot's `supported_endpoints` in `aiproxy models -p '<provider-label>' --upstream` (substitute the configured provider label), even when the current proxy cannot serve those paths. Keep local configuration annotations separate. Missing, malformed or unrecognized optional metadata should remain unknown and should not cause a valid model entry to disappear. Use known endpoint labels and avoid heuristics based on vendor or model name.
2. Preserve existing credential handling, discovery bounds, and accepted catalog shapes. Document how to distinguish a local `model_not_found` (check the public `<provider-label>/<model-name>`), a local `unsupported_operation` for a resolved model (check its capabilities), and an upstream error after dispatch (check the configured `upstream_name`, advertised endpoint and credential access). A listing is advisory; it makes no config changes and establishes neither entitlement nor inference success.

Acceptance criteria:

- Mock wrapped and bare-list responses show several endpoint combinations, retain a model with missing or malformed metadata, and preserve the configured/not-in-config annotations. Non-Copilot listings still behave as before.

Verification: from `<repo-root>`, `go test ./cmd/aiproxy -run 'Copilot|ListUpstreamModels' -count=1`.

Completion evidence: the discovery subagent added bounded endpoint decoding, deterministic advisory output, CLI regressions and troubleshooting docs. The focused command passed in the subagent and coordinator runs. `make vet test`, `make test-race`, `make docs-contract`, `make integration` and `git diff --check` passed against the discovery-only code changes. No live calls were made.

### Task COPILOT-OPS-02: Establish a contract for each new native operation

Status: completed

Kind: investigation

Priority: P1 — determines which operations can move from discovery to serving.

Dependencies: none. COPILOT-OPS-01 can help with catalog inspection; the deferred chat live task is related evidence, not a prerequisite for public-source analysis.

Primary ownership: this record and sanitized Copilot protocol fixtures.

Finding: the sources above establish candidate paths and formats. `internal/copilotlogin/auth.go` provides existing chat and listing headers; their applicability to Responses and Messages with aiproxy's saved OAuth token has not been established. Messages in particular must not inherit the standalone Anthropic adapter's credential scheme.

Requirements:

1. For Responses and Messages separately, record the evidence for model ID and advertised path, origin/base path, bearer acceptance or any exchange requirement, minimal operation-specific headers, and the JSON, SSE, usage and error shapes. Label what each source or fixture establishes. Check whether a required header can be adapter-owned within the current forwarding policy.
2. If the maintainer authorizes live calls with their own eligible app and account, use the intended origin and an advertised model for a minimal JSON and SSE smoke per operation. Record the outcome and which origin/account class was checked without recording credentials, device codes or account identifiers. A Business origin override needs its own evidence. Use an isolated test credential; do not borrow another application's client identity.

Acceptance criteria:

- Each operation has a written proceed/defer decision and evidence sufficient to build its native request and response fixtures, or a precise missing fact. If live access is unavailable, obtain a maintainer decision on proceeding at mock-only scope for an evidenced contract; otherwise defer that operation. A mock success does not establish live OAuth eligibility, endpoint access or Business compatibility.

Verification: review the pinned references and sanitized evidence against the table above; record live verification as unrun where applicable.

Investigation outcome (mock-only implementation under the current request):

- **Responses — proceed with COPILOT-OPS-03.** The VS Code agent host sends a native OpenAI Responses body and the pinned CAPI client routes it to `POST {base}/responses`. The existing aiproxy Responses path can carry the native JSON and SSE.
- **Messages — proceed with COPILOT-OPS-04 for baseline native JSON/SSE.** The separate Anthropic-shaped `POST {base}/v1/messages` has evidence for both modes and the same direct bearer in the agent host. Defer beta negotiation, feature-specific compatibility and live eligibility. Use a text-block array for `system` in fixtures and examples; the VS Code wrapper explicitly normalizes strings to that form for CAPI. aiproxy should pass the supplied form through and let the upstream decide, without promising that the string form works.

Pinned evidence:

- **Actual dispatch and credential.** The [VS Code lockfile](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/pnpm-lock.yaml#L5566-L5567) pins `@vscode/copilot-api@0.5.2`. In the [published implementation](https://unpkg.com/@vscode/copilot-api@0.5.2/dist/index.js), `makeRequest` dispatches `ChatResponses`, `ChatMessages` and `Models` to `/responses`, `/v1/messages` and `/models`. `DomainService` defaults to `https://api.githubcopilot.com` and uses a supplied `endpoints.api` when present. The agent host [looks up endpoint/SKU metadata](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/node/shared/copilotApiService.ts#L1247-L1312), then supplies the **same GitHub user token** as `Authorization: Bearer` for [models and Responses](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/node/shared/copilotApiService.ts#L701-L778) and [Messages](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/node/shared/copilotApiService.ts#L940-L992). Those dispatch branches do no exchange. The ordinary Copilot Chat extension also has a [separate token-exchange flow](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/extensions/copilot/src/platform/authentication/node/copilotTokenManager.ts#L252-L264); neither client establishes acceptance of aiproxy's operator-provisioned OAuth token.
- **Model IDs and metadata.** The published [`CCAModel` type](https://unpkg.com/@vscode/copilot-api@0.5.2/dist/types.d.ts) includes `id` and `supported_endpoints`; the [VS Code extension chooses request types](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/extensions/copilot/src/platform/endpoint/node/chatEndpoint.ts#L345-L371) using those paths. [OpenCode uses the returned ID as `modelID`](https://github.com/anomalyco/opencode/blob/b5bb6baeda3a3a4db474207282bed20e92e0d25d/packages/core/src/github-copilot/models.ts#L159-L183) and has its own fallback heuristic for absent metadata. For aiproxy, `upstream_name` is the exact configured upstream ID sent as `model`. Use local `capabilities` to admit the requested operation; the CLI listing is advisory. No vendor/name heuristic, Claude dash/dot remap, automatic origin lookup, runtime catalog discovery, or cross-protocol fallback.
- **Responses wire and errors.** The [agent-host Responses sender](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/node/shared/copilotApiService.ts#L733-L778) forwards the native JSON body (`model`, `input`, `stream`, tools) and returns the raw successful response. The [Codex proxy](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/node/codex/codexProxyService.ts#L347-L372) handles both media types. Its [mock SSE payload](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/test/node/codex/codexProxyService.test.ts#L168-L196) nests `output` and `usage` under `response`; its [mock non-streaming JSON](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/test/node/codex/codexProxyService.test.ts#L266-L276) returns the response object directly. The [extension's Responses parser](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/extensions/copilot/src/platform/endpoint/node/responsesApi.ts#L1495-L1547) reads `response.completed.response.usage` (`input_tokens`, `output_tokens`, `total_tokens`, cached details) and handles `response.incomplete` and `response.failed`; it also handles a [flat SSE `error` event](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/extensions/copilot/src/platform/endpoint/node/responsesApi.ts#L1293-L1322). The agent-host HTTP error helper accepts conforming envelopes and locally wraps other bodies; that wrapping does not establish a single upstream Responses error schema.
- **Messages wire and errors.** The [agent-host sender and consumers](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/node/shared/copilotApiService.ts#L909-L992) send native `model`, `messages`, `max_tokens`, optional `system` blocks and `stream`; they consume an Anthropic `message` JSON object or SSE. The extension reads [JSON usage](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/extensions/copilot/src/platform/endpoint/node/messagesApi.ts#L1028-L1041) and collects [`message_start.message.usage`](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/extensions/copilot/src/platform/endpoint/node/messagesApi.ts#L1174-L1186) and later [`message_delta.usage`](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/extensions/copilot/src/platform/endpoint/node/messagesApi.ts#L1306-L1336) with input/output and cache read/creation counts. The agent host recognizes content-block events through `message_stop` and [Anthropic `event: error` envelopes](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/node/shared/copilotApiService.ts#L1411-L1484). Its [HTTP error helper](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/node/shared/copilotApiService.ts#L367-L401) preserves `{"type":"error","error":{"type":"…","message":"…"}}` when supplied and can synthesize it. These are wire shapes and client expectations; no server response was captured for this investigation.

Proposed upstream header policy for the two new operations:

| Header                                                  | Responses                                                                                       | Messages                                                                                     |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Authorization`, `Content-Type`                         | Stored `CopilotToken` as bearer, `application/json`                                             | Same; no Anthropic API key                                                                   |
| `X-GitHub-Api-Version`, `OpenAI-Intent`                 | Adapter-owned `2026-08-01`, `conversation`                                                      | Adapter-owned `2026-08-01`, `messages-proxy`                                                 |
| `Anthropic-Version`, `Anthropic-Beta`                   | Both omitted                                                                                    | Adapter-owned `2023-06-01` as baseline; omit beta                                            |
| `Accept`                                                | `text/event-stream` for `stream:true`, `application/json` otherwise                             | Same                                                                                         |
| `Copilot-Vision-Request`                                | `true` only for native `input_image` parts in `input[].content` or tool-result `input[].output` | `true` only for native `image` parts in `messages[].content` or within `tool_result.content` |
| `X-Initiator`, client identity and interaction metadata | Omit                                                                                            | Omit                                                                                         |

- The published CAPI mixin overwrites `X-GitHub-Api-Version` with `2026-08-01` for both request types, including the Messages wrapper's `2026-01-09` assignment. The wrapper intents are client choices; [OpenCode sets a different intent](https://github.com/anomalyco/opencode/blob/b5bb6baeda3a3a4db474207282bed20e92e0d25d/packages/core/src/plugin/provider/github-copilot.ts#L570-L644). The VS Code agent host generates `X-Request-Id` for both, adds `X-Interaction-Type: messages-proxy` on Messages, and omits `X-Initiator` on both; Messages explicitly explains why a hardcoded initiator would mislabel traffic. The mock policy uses the two evidenced intents and omits the separate interaction/request IDs and editor/device/session, integration, experiment and HMAC headers. Neither the CAPI mixin nor the two senders explicitly sets `Accept` or derives vision. `Accept` is aiproxy's existing body-derived policy; the proposed vision checks match OpenCode's two native content shapes. These choices do not establish a live header requirement or vision access.
- The CAPI client and agent-host Messages sender inject neither Anthropic header. The [VS Code Claude proxy](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/src/vs/platform/agentHost/node/claude/claudeProxyService.ts#L648-L672) forwards a supplied version and filters betas; the [extension's beta selection](https://github.com/microsoft/vscode/blob/9f986493a4afd4563a6117d3886dd293a2b28db8/extensions/copilot/src/platform/endpoint/node/chatEndpoint.ts#L299-L335) is model/feature-dependent. The [OpenCode native Messages protocol](https://github.com/anomalyco/opencode/blob/b5bb6baeda3a3a4db474207282bed20e92e0d25d/packages/ai/src/protocols/anthropic-messages.ts#L1656-L1665) sets `anthropic-version: 2023-06-01`; its [Copilot hook](https://github.com/anomalyco/opencode/blob/b5bb6baeda3a3a4db474207282bed20e92e0d25d/packages/core/src/plugin/provider/github-copilot.ts#L424-L436) replaces the protocol adapter's `x-api-key` with a bearer. Fix the version to that baseline for the mock, without a new version or beta forwarding surface. Which versions/headers the service actually requires, and any betas needed by particular tool/thinking/cache features, are unverified.

aiproxy implementation boundaries:

- Keep the per-target credential (`credential_ref` or the authorized workspace's saved encrypted DB device token) and the existing `clientForProvider` transport, tenant origin checks, context/cancellation, redaction and error handling. Use `joinBaseURLAndPath`: a configured `/prefix/` gives `/prefix/responses` and `/prefix/v1/messages`; `/prefix/v1/` gives `/prefix/v1/messages` without duplicating `/v1`. Keep chat/listing paths and headers as in `internal/copilotlogin/auth.go`: version `2026-06-01` for both, `conversation-edits` and `x-initiator:user` for chat, with existing chat vision detector/`Accept`. Both new operations keep `upstreamUserAgent` selection in `internal/provider/provider.go` (explicit effective `user_agent`, then enabled/valid `forward_user_agent`, then `aiproxy/<version>`); do not synthesize a `vscode_*` or another client's identity. No exchange, refresh, or discovery triggered by inference or a `401`/`403`.
- Enforce owned and intentionally absent headers case-insensitively through **both** fixed maps and configured `forward_headers` for the new Copilot operations. `prepareUpstreamHeaders` checks `IsReservedUpstreamHeader` (`internal/config/upstream_headers.go`) for fixed maps and skips names already set; `applyForwardedHeaders` runs afterward and checks only deferred names and existing nonempty values before considering caller values. The current Copilot helper's pre-merge deletions do not prevent an explicit forward allowlist from reintroducing an omitted `Cookie2`, beta, interaction, or image-free vision header. Protect the matrix above, credential/cookie headers, `X-Interaction-Id`/`X-Interaction-Type`, `X-Request-Id`, `Copilot-Session-Token`, `Copilot-Integration-Id`, and the CAPI identity headers (editor/version, device, VS Code session/machine, experiment context, `Request-Hmac`). Preserve unrelated allowed forwarding and non-reserved static fixed headers with current precedence; fixed values are masked in request snapshots, while bearer redaction occurs at payload-log serialization. Scope the guard to the new Copilot operations.
- Route by the existing literal-model/alias capability gates in `internal/httpapi/operations.go`; retain chat default, no Copilot `protocol`, and chat-only regex rules (rule validation shares `validateProviderCapability`). Use the standard admitted body/model rewrite and shared `executeUpstream`. Responses reuses `openAIPassthroughHandlers` (`internal/provider/openai.go`) for JSON usage and nested SSE usage. Its stream-error observer only recognizes a non-null top-level `error` field, so flat `error` and nested `response.failed` frames pass through but need not be classified as stream failures by inherited telemetry. Messages can reuse `usageFromAnthropicBody` and `newAnthropicMessagesStreamUsageReadCloser` (`internal/provider/anthropic.go`), including Anthropic cache counts and split SSE usage. Keep upstream response headers for the shared pipeline instead of taking the standalone adapter's forced content types. Preserve native tool/thinking bytes, upstream status and JSON errors, shared HTTP handling of non-JSON errors (`internal/httpapi/response.go`), and ordinary alias retries. Responses retains the existing scoped encrypted-reasoning behavior, while Messages is excluded. No additional field rewriting or stream re-encoding.

Synthetic fixture outlines (loopback or intercepted transport only):

- **Responses:** local ID mapped to `responses-fixture`; POST JSON with `input`, a function tool and a function call/result in history. Return an `object: "response"` with typed `output` and `usage: {"input_tokens":10,"output_tokens":5,"total_tokens":15,"input_tokens_details":{"cached_tokens":2}}`. Stream `response.created`, a text/tool delta and `response.completed` with the same nested usage, split into chunks; verify exact framing and `10/5/15`, cached `2`. Add a native terminal failure/`error` frame and a synthetic non-retryable JSON `401`/`403` to assert pass-through and no exchange. Exercise `input_image` versus unrelated metadata containing that name.
- **Messages:** local ID mapped to `messages-fixture`; POST `system` text blocks, `max_tokens`, a `tool_use`/`tool_result` history, and opaque signed thinking. Return a native `type: "message"` with content blocks and `usage` with input `10`, cache creation `2`, cache read `3`, output `5`. Stream `message_start` with input/cache usage, thinking/tool `content_block_*`, `message_delta` with output usage, and `message_stop`; verify bytes and `15/5/20`, cached `5`. Add a native JSON error and an `event: error` stream; exercise genuine native image blocks versus tool-schema metadata. Do not infer beta or vision access from successful fixture delivery.
- **Both:** assert URL/path joining, rewritten ID and otherwise preserved payload, JSON/SSE Accept, single stored bearer, and configured versus default UA. Attempt to inject owned/omitted fields via mixed-case fixed and forwarded names; verify absence or adapter value on the wire, ordinary header precedence/masking, and bearer payload-log redaction. Verify cancellation reaches the upstream, missing credentials and unsupported model/alias capabilities cause zero upstream calls, and alias retries retain the same operation. Keep the chat/listing mock regressions.

Verification evidence: reviewed the pinned source and local paths above; the [npm tarball](https://registry.npmjs.org/@vscode/copilot-api/-/copilot-api-0.5.2.tgz)'s SHA-512 matches the VS Code lock and its `dist/index.js` matches the linked bytes. Fixtures above are proposed. No Go tests or live catalog, account, OAuth, inference, or Business-origin checks ran. App/account entitlement, whether discovery or extra metadata is required for any live credential, and exact per-model availability (including `gpt-6.1-terra`) remain undetermined; an explicit Business override needs independent authorized verification.

### Task COPILOT-OPS-03: Allow explicit native Responses on Copilot models

Status: completed

Kind: improvement

Priority: P1 — first serving extension, allowing Responses-only models to be configured accurately.

Dependencies: COPILOT-OPS-02 approval for Responses.

Primary ownership: `internal/config/capabilities.go`, `internal/config/model_passthrough.go`, `internal/provider/githubcopilot.go`, `internal/copilotlogin/auth.go` as needed, and focused config, provider, HTTP and catalog tests.

Finding: validation and the adapter independently reject Responses. `ensureOperationSupported` in `internal/httpapi/operations.go` already checks effective capabilities for literal models and the intersection for aliases. `buildModelPassthroughs` shares provider capability validation, so widening the provider's set alone would also widen regex rule validation.

Requirements:

1. Enable explicit `responses` for literal models and keep the default `chat`. Reuse static HCL/JSON, CLI model editing and managed provider capabilities (`internal/httpapi/admin_providers.go`, `internal/dbmerge/dbmerge.go`, existing web form metadata). Keep `protocol` rejected and Copilot `model_passthrough` rules `chat`-only with existing grants. No storage migration is expected.
2. Route the Responses payload through the evidenced path and operation-specific headers using `CopilotToken`, the normal model rewrite, and existing upstream transport and native OpenAI response handling. Preserve tool fields and native JSON/SSE, usage accounting when supplied, cancellation and upstream errors. Preserve existing Responses reasoning policy and alias retry behavior. Apply the shared serving checks below.

Acceptance criteria:

- Omitted, empty, or explicitly chat-only capabilities still serve chat and reject Responses before upstream I/O. Explicit Responses-only models reject chat locally; a dual-capability model serves each operation on its respective path. The effective capabilities appear in local model cards and work through managed and static configuration. Copilot regex rules still reject the new capability.
- Mock inference verifies path, rewritten model, JSON/SSE framing and usage, cancellation and an upstream error. A compatible alias serves Responses; a model or alias without that capability makes zero upstream calls for it.

Verification: focused serving checks below; COPILOT-OPS-05 runs the final repository gates.

Completion evidence: the Responses subagent implemented the native route, operation-owned headers, literal model opt-in, model-ID rule bounds, CLI and managed model regressions, and docs. The focused six-package Go command, PostgreSQL `Copilot|ProviderTypes` suite, auth and Responses race tests, 77 provider-form tests, `make docs-contract` and `git diff --check` passed. The coordinator reviewed the changes and reran focused provider, HTTP, config and PostgreSQL app Responses tests. Verified with mocks; live endpoint and OAuth eligibility remain open.

### Task COPILOT-OPS-04: Allow explicit native Messages on Copilot models

Status: completed

Kind: improvement

Priority: P2 — adds the Anthropic-shaped operation once its distinct contract is established.

Dependencies: COPILOT-OPS-02 approval for Messages. Sequence edits with COPILOT-OPS-03 because they share adapter, capability policy and tests.

Primary ownership: the Copilot adapter and config policy, plus native Messages response handling from `internal/provider/anthropic.go` where reusable.

Finding: `doAnthropicMessages` provides a reference for native JSON and `message_start`/`message_delta` usage observation, but it sends Anthropic `x-api-key` and version headers. Copilot has its own bearer and metadata policy in `internal/copilotlogin/auth.go` and `internal/config/upstream_headers.go`.

Requirements:

1. Enable explicit `messages` for literal models on the same config surfaces as Responses. Route to the evidenced native Messages path using the Copilot token and only contract-required adapter headers. Reuse the native Messages response/usage handling as appropriate. Keep thinking and tool blocks intact and keep the existing exclusion from encrypted-reasoning stripping.
2. Check any required version or beta headers against the existing caller/fixed-header policy; do not let inbound auth, cookies, `x-api-key` or caller Copilot metadata control the upstream request. Keep Chat Completions headers and behavior compatible. Apply the shared serving checks below.

Acceptance criteria:

- A Messages-only model serves native JSON/SSE and records usage when present. A model enabled for both Messages and another shipped operation can serve each independently. A chat-default model, incompatible alias or regex rule cannot gain Messages access. Mock cases verify the path, bearer and header boundaries, native tool/thinking content, upstream error and cancellation.

Verification: focused serving checks below; COPILOT-OPS-05 runs the final repository gates.

Completion evidence: the Messages subagent added native routing, the shared operation-scoped header guard, Anthropic-shaped usage observation, opt-in checks across static and managed configuration, and corresponding docs. The focused six-package Go command, PostgreSQL `Copilot|ProviderTypes` suite, provider/config policy checks, Copilot provider/HTTP/auth race tests, 77 provider-form tests, `make docs-contract` and `git diff --check` passed. The coordinator reviewed the changes and reran focused native Messages and PostgreSQL checks. No live calls were made.

### Task COPILOT-OPS-05: Review and verify Copilot endpoint support

Status: completed

Kind: improvement

Priority: P1 — check the combined routing, credential and catalog behavior before closing the implementation.

Dependencies: COPILOT-OPS-01, COPILOT-OPS-02, COPILOT-OPS-03 and COPILOT-OPS-04. If contract investigation defers an operation, revise this dependency and review only delivered operations.

Primary ownership: independent review of the combined changes and the shared serving checks below.

Finding: each task has focused checks; the final combination shares capability validation, header policy, aliases and the managed catalog path.

Requirements:

1. Verify the implemented discovery and serving acceptance criteria, paying particular attention to local rejections, workspace/credential boundaries, model-ID rules and existing chat defaults.
2. Run the shared verification and confirm that the model catalog, supported-operation matrices and examples agree with the delivered behavior and mock-only scope.

Acceptance criteria:

- Review findings are resolved and required checks pass. Any external prerequisite or remaining verification limitation is recorded with its scope.

Verification: shared serving checks below.

Review evidence on the combined endpoint implementation: `make vet test docs-contract`, `make integration`, `pnpm docs:build`, focused regressions, 77 provider-form tests, offline example validation, loopback binary smoke for the new operations and diff/format checks passed. The serial PostgreSQL race suite passed with 3,154 test/subtest passes and no skips after setting the fixture connection time zone to UTC; timestamp failures without that setting also reproduced at `32bc313`. The reviewer reproduced a shared native Messages accounting defect at the base revision and in the new Copilot operation; COPILOT-OPS-06 must resolve it before this review closes. Reverify the final revision after the fix.

Completion evidence: the independent reviewer verified COPILOT-OPS-06 against the original reproductions and a loopback cumulative-counter check for Copilot, Anthropic, OpenCode Zen and OpenCode Go. The final `make vet test docs-contract`, `make integration`, serial PostgreSQL 17.12 race suite with UTC connections (3,154 tests/subtests, zero skips), and diff/format checks all passed from `<repo-root>`. Live Copilot access, model eligibility and Business-origin compatibility remain unverified.

### Task COPILOT-OPS-06: Preserve native Messages stream usage across partial counters

Status: completed

Kind: defect

Priority: P1 — the new Copilot Messages path can undercount billed prompt and total tokens on otherwise successful streams.

Dependencies: COPILOT-OPS-04 and the finding from the initial COPILOT-OPS-05 review.

Primary ownership: the shared native Messages observer in `internal/provider/anthropic.go` and focused provider/HTTP accounting regressions.

Finding: `observeAnthropicMessagesStreamEvent` converts each event's partial usage into combined counts before merging. If `message_start` reports 10 input, 2 cache creation and 3 cache read tokens and `message_delta` repeats 10 input with 5 output tokens but omits the cache fields, the observer reports 10/5/15 prompt/completion/total while retaining five cached tokens. Correct result: 15/5/20. The undercount also reaches `/v1/billing/usage`. The defect is present in the shared observer at `32bc313`; Copilot Messages now depends on it.

Requirements:

1. Merge the native cumulative input, output, cache creation and cache read counters per stream before converting to internal usage. Omitted fields must keep previously observed totals and repeats must not be counted twice. Scope this to native Messages usage observation; preserve shared response forwarding, wire SSE bytes, stream errors, and the other protocols' accounting behavior.
2. Exercise the repeated-input/missing-cache case through the Copilot provider and billing handler. Preserve coverage for the existing output-only delta and split SSE framing.

Acceptance criteria:

- A regression fails before the fix and passes after it: prompt/completion/total is 15/5/20, cache creation/read remains 2/3, with identical SSE bytes. `/v1/billing/usage` retains the combined prompt total for Copilot Messages.
- Native Messages error forwarding, existing output-only usage, and Anthropic/OpenCode callers of the shared observer still pass targeted tests.

Verification: provider and HTTP Copilot/Anthropic/OpenCode native stream regressions with `go test -race`, and final gates rerun in COPILOT-OPS-05.

Completion evidence: the fix subagent reproduced 10/5/15 before the fix in both the provider observer and HTTP billing, then verified 15/5/20, cache creation/read 2/3, and byte-identical SSE after it. The targeted `go test -race ./internal/provider ./internal/httpapi -run 'Copilot|Anthropic|OpenCode.*Messages' -count=1` and explicit Zen/Go native Messages regressions passed. The coordinator reviewed the observer changes and reran the provider and billing reproductions. Final gates are tracked in COPILOT-OPS-05.

## Shared serving checks and definition of done

- Verify the default origin and a configured base with path/trailing slash, using fixed operation suffixes. When adding Messages, test URL joining without a duplicated `/v1`. Keep regular credential selection, tenant origin checks, transport and header redaction in the existing request pipeline. Check that rejected operations do not reach the adapter/upstream and accepted calls preserve their operation across any normal alias retry.
- Verify file and managed model edits, including existing rows that omit capabilities, and the resulting local `/v1/models` and alias capabilities. Confirm the existing CLI flags and web capability picker use the updated metadata. Use focused regressions at the affected entry points; keep both existing chat behavior and copied/derived model behavior covered.
- Update the public provider and capability matrices checked by `scripts/check-doc-contracts.sh`, Copilot routing/config docs, and focused examples to match only delivered operations. Describe endpoint metadata vs. local opt-in and label the scope of mock and live evidence.
- Focused checks from `<repo-root>`: `go test ./internal/config ./internal/provider ./internal/httpapi ./internal/dbmerge ./internal/e2e ./cmd/aiproxy -run 'Copilot|ModelPassthrough' -count=1` and `make docs-contract`. Verify managed persistence with the test database (`AIPROXY_TEST_DATABASE_URL`) and the existing provider-form test if its behavior changes (`pnpm --filter @aiproxy/web-ui test src/pages/providers-page.test.tsx`). Record results, skips and live evidence per operation before closing its task.
- Final gates from `<repo-root>`: `make vet test docs-contract` and `make integration` on Linux with workspace dependencies installed. With `AIPROXY_TEST_DATABASE_URL` set to a disposable test database and connection time zone UTC, run `go test -race -p 1 -count=1 -timeout=20m ./internal/store ./internal/dbmerge ./internal/httpapi ./internal/app`.
