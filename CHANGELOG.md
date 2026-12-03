## Unreleased

### Clarifications

- Workspace ownership/reporting does not provide a funded pool, hard spending
  bound or payer assignment. Existing user/team quotas remain completion-based
  admission thresholds; ownerless DB and static/anonymous traffic are outside
  those owner quotas. Documented cache/stream overshoot, missing-data gaps and
  late ledger-write failures after owner deletion without changing attribution.
  See [spending contract](website/docs/operations.md#spending-contract-owner-quotas-not-funded-workspace-caps).

### Compatibility Changes

- Direct provider and alias updates/deletes and provider credential updates now
  return the same `404` for hidden resources, missing names and valid workspace
  selector mismatches. All supplied selectors must agree, including for global
  administrators. Denied writes save nothing and do not request activation.
  See [direct catalog writes](website/docs/api-reference.md#direct-catalog-writes).

- Starting a Copilot device flow by provider name and updating, deleting,
  rotating, or revoking an existing key now enforce current visibility and every
  supplied workspace selector, including for global administrators. Hidden or
  missing targets and valid selector mismatches return the same `404` without
  changes or issuer calls. Offboarded callers now get `404` instead of `403` for
  writes to keys they can no longer see; visible read-only shares still return
  `403`. Offboarding does not revoke distributed bearers.

- Database serving revisions now reconcile across replicas without notifications.
  New DB-backed admission fails closed with `503 serving_stale` after 30 seconds
  without confirmed freshness; `/readyz` fails while `/healthz` and trusted HCL
  inference remain available. Key revocation refreshes independently of invalid
  catalogs, and admitted work may finish. Local activation/revision headers and
  admin serving status never claim cluster acknowledgement. File policy changes
  still require rollout to every replica. See
  [bounded replica convergence](website/docs/operations.md#bounded-replica-convergence).

- OIDC now signs in existing accounts only, including previously redeemed
  invitees; unknown identities are never provisioned, even with public password
  registration enabled. Lookup errors fail closed and SSO preserves memberships
  without automatic personal-workspace creation or System enrollment.

- Account deletion now activates its personal-key cascade on the receiving
  instance before returning success: new requests using those bearers receive
  `401`. Team/other-user keys and spend history remain; workspace offboarding
  and already-admitted work are unchanged. Confirmed deletions report
  `X-Aiproxy-User-Deleted` and `X-Aiproxy-User-ID`, including activation failures
  that require operational reload/restart rather than another DELETE.
  See [local revocation recovery](website/docs/operations.md#account-deletion-and-local-revocation).
- Database key issuance now commits the key, intended owner and user/team grants
  in one authorized transaction; validation or persistence rejection requests no
  reload and leaves no partial key. Creation/rotation report confirmed saves with
  `X-Aiproxy-Key-Saved`, `X-Aiproxy-Key-ID` and `Location`, including post-commit
  failures. Lost one-time bearers require reading and rotating the existing key,
  never plaintext replay; duplicate creation names return `409` without changes.
  See [key recovery](website/docs/operations.md#database-key-issuance-recovery).
- Managed provider deletion, disabling, model removal and incompatible
  inheritance/type/capability/protocol edits now reject before commit when they
  would strand aliases or derivatives, including disabled derivatives and model
  policy overlays. Retarget/delete referencers first; there is no cascade or
  force-delete. Graph-affecting aggregate writes serialize in PostgreSQL, and
  dependency rejection leaves rows/revisions/ready Copilot flows unchanged with
  no reload. Valid saved edits can still fail runtime activation for unrelated
  operational reasons. Provider DELETE now reports the durable saved header.
  See [cleanup and preflight](website/docs/operations.md#managed-catalog-dependencies-and-cleanup).
- DB bearer `GET /v1/billing/usage` now returns only the caller's immutable
  key/workspace usage, not every key sharing an editable tenant/client label.
  Label edits and rotation preserve own-key history; deletion/recreation does not
  inherit it. HCL tenant reporting remains static/System-only, file-only anonymous
  reporting stays unfiltered, and authorized global dashboard aggregates remain
  available. Credential IDs are not emitted as billing JSON or new metrics labels.
  The rolling, process-local usage/cost view is an estimate, not an invoice.
- Tenant-managed providers and probes now default-deny outbound access and
  require exact operator-approved public HTTPS origins in
  `multi_tenancy.allowed_upstream_origins` (HCL/JSON). The destination workspace
  policy also applies to global-administrator-authored tenant rows, inherited
  settings, credential-only edits and old rows at activation. Host secret/
  Copilot sidecar references, caller Authorization forwarding and cleartext
  exceptions are System-only. Tenant-owned encrypted DB API keys and Copilot
  DB credentials remain supported. New connections validate all DNS answers
  and dial only public IPs, without environment proxies or weakened TLS;
  same-origin redirects remain supported. Trusted System/HCL and file-only
  behavior is unchanged. Run the candidate binary's
  [`validate --check-db` preflight](website/docs/operations.md#tenant-provider-policy-upgrade)
  and repair old tenant rows before upgrading; disabling them is not a repair.

### Features

- Add [native Responses and Messages](website/docs/providers-and-routing.md#github-copilot)
  for declared GitHub Copilot models that explicitly enable `responses` or
  `messages`. Chat stays the default. `aiproxy models --upstream` shows each
  Copilot model's advertised endpoints. Verified with local JSON and SSE fixtures.

- Add opt-in [model-ID passthrough](website/docs/configuration.md#model-id-passthrough):
  static providers can forward matching upstream IDs without a literal model
  entry. Literal routes take priority, static bearers need explicit rule grants,
  and rule traffic is grouped and unpriced without discovery or new model cards.

- Extend static model-ID passthrough to Anthropic, Gemini, OpenCode Zen/Go and
  GitHub Copilot. OpenCode rules pin a protocol; Gemini-style rules accept one
  bare model ID. No new operations, discovery or grant types. Copilot rule
  dispatch is verified with local fixtures, not against live GitHub.

- Add signed-out `/invite` onboarding with public registration closed. Send a
  one-time code separately for the recipient to paste on the clean `/invite`
  page. Codes in URLs are ignored. Revoke and reissue pending invitations
  previously shared as code-bearing links. See
  [invitation onboarding](website/docs/api-reference.md#invitation-onboarding).

- Add scoped `encrypted_reasoning` policies at root/provider/model/alias scope,
  with whole-block inheritance, explicit safe resets, derived model-policy
  overlays, HCL/JSON conversion and CLI editing. Managed provider/model/alias
  APIs store sparse local intent and expose read-only effective metadata;
  dedicated provider/model web controls remain pending.
  Direct chat-completions/Responses requests can now pre-strip history or make
  one narrowly gated same-identity recovery attempt (at most two calls), never
  fail over or use alias cooldowns. Aliases retain one extra recovery attempt
  total: explicit alias policies keep stripped bodies through normal failover;
  otherwise target-local policy starts from the original admitted body.
  Established streams, peer controls and failed bounded inspection never
  authorize recovery. Stripping may remove unsigned typed reasoning as well as
  opaque items and can lose continuity; it does not decrypt output.
  See [configuration](website/docs/configuration.md#scoped-encrypted-reasoning)
  and [attempt bounds](website/docs/providers-and-routing.md#scoped-encrypted-reasoning).
- Clarify managed policy updates: omitted provider/alias policy preserves it,
  explicit null removes it, `{}` resets and objects replace wholesale.
  **Alias null now removes its override**, intentionally selecting per-target
  policy instead of preserving an explicit sticky alias. Omitted/null `models`
  still preserves the collection; arrays replace local definitions/overlays.
  Concrete/derived transitions carrying stored model policies require an explicit
  model array.
  Existing databases need `aiproxy migrate up`; the additive migration leaves
  legacy null-policy derivative rows inert without rewriting model history.
  Invalid stored policy/active overlays reject reload with the old runtime intact.
  See [managed intent](website/docs/api-reference.md#encrypted-reasoning-policy-intent).
- Add opt-in Peer Deferred Transport v1 for static `openai-compatible` chat
  callers and static chat receivers/eligible aliases. Versioned, authenticated
  submissions and incremental finite polls preserve JSON/native SSE output,
  with bounded in-memory execution/retention, protected submit replay and reload
  draining. Peer control failures never silently start new inference.
  [Configuration](website/docs/configuration.md#peer-deferred-transport-v1) and
  [operational limits](website/docs/operations.md#peer-deferred-transport-v1)
  describe single-process/sticky routing, restart/rolling loss and cancellation
  limits; this is not Batch or Responses background mode.
- Allow model-level caller `deferred_transport` so ordinary and deferred chat
  models can share one static `openai-compatible` provider. Provider-level blocks
  remain compatibility defaults; model blocks replace them rather than merge.
  Static derivatives support local transport-only overlays on inherited models.
  Receiver configuration stays provider-only and ordinary calls remain ordinary.
- Add provider-only upstream TLS ClientHello profiles: native Go TLS by default,
  frozen bundled Chrome 133/Safari 16.0 presets from uTLS v1.8.2, and strictly
  validated static custom JSON recipes. Profiles cover inference, health and model
  discovery, retaining certificate/hostname verification and profile-aware graceful
  reload. Managed providers support built-ins only; custom paths/content are never
  exposed in admin views.
- Add an optional local Bun `fetch` capture/export/structural-comparison tool and a
  measured Bun 1.4.4 Linux x64 fixture. This changes ClientHello only, not the full
  HTTP/browser/Bun stack, and makes no live-provider, WAF or bot-acceptance guarantee.

## [0.20.0](https://github.com/egose/aiproxy/compare/v0.19.0...v0.20.0) (2026-08-24)

### Features

* switch release workflows to repo-toolkit go release commands ([17a7f28](https://github.com/egose/aiproxy/commit/17a7f28f6ddc37efa07e70d32850b4c5b1dfeb86))

## [0.19.0](https://github.com/egose/aiproxy/compare/v0.18.1...v0.19.0) (2026-08-24)

### Features

* refactor release image publication into reusable workflow ([b4ba39a](https://github.com/egose/aiproxy/commit/b4ba39acb61c2abf9c775e89cde79896183f82e9))
* split release verification from image publishing ([8abd417](https://github.com/egose/aiproxy/commit/8abd417fa3f84f3dbd43ca4452790471a7730101))

## [0.18.1](https://github.com/egose/aiproxy/compare/v0.18.0...v0.18.1) (2026-08-24)

### Bug Fixes

* use raw image inspection for published config digest ([f4fc10f](https://github.com/egose/aiproxy/commit/f4fc10febf8842edfb82cc7770f1aa86158a6316))

## [0.18.0](https://github.com/egose/aiproxy/compare/v0.17.1...v0.18.0) (2026-08-24)

### Features

* harden toolchain, release, and packaging workflows ([c10c65e](https://github.com/egose/aiproxy/commit/c10c65e38e6ee7872abb04976504ea05aa476147))

## [0.17.1](https://github.com/egose/aiproxy/compare/v0.17.0...v0.17.1) (2026-08-23)

## [0.17.0](https://github.com/egose/aiproxy/compare/v0.16.0...v0.17.0) (2026-08-23)

### Features

* delegate image publication to shared docker build-push action ([5d8b29b](https://github.com/egose/aiproxy/commit/5d8b29b02d919b65d8e577f38014f648c0c18bdb))
* **website:** add docs contract validation and workflow gating ([2dbe10f](https://github.com/egose/aiproxy/commit/2dbe10f5391ac339e1a9b0af62e48b9b116df855))
* **website:** add website workspace and docs app configuration ([9a73814](https://github.com/egose/aiproxy/commit/9a738141a21bfefcf33124d41d30854fef0d1436))

### Bug Fixes

* normalize doc contract tables before comparison ([c4913f6](https://github.com/egose/aiproxy/commit/c4913f69d92f59b72275531263593298ed4b4f67))

### Documentation

* update codebase health follow-up notes for publish workflow changes ([ed9d5ce](https://github.com/egose/aiproxy/commit/ed9d5ce69997a799dc536eb711291a3711842d9d))

## [0.16.0](https://github.com/egose/aiproxy/compare/v0.15.0...v0.16.0) (2026-08-23)

### Features

* **website:** add restricted provider inheritance and derived provider editing ([66d9ff9](https://github.com/egose/aiproxy/commit/66d9ff94bea5368757273c7dc307e646c502e0c6))

### Documentation

* **website:** document provider inheritance and update examples ([21db482](https://github.com/egose/aiproxy/commit/21db482da9c19ad75c7f5a6760808155748df4d9))

## [0.15.0](https://github.com/egose/aiproxy/compare/v0.14.0...v0.15.0) (2026-08-10)

### Features

* **website:** add metrics token gating, explicit provider disablement, and dashboard transport c... ([f785bb6](https://github.com/egose/aiproxy/commit/f785bb686ae1be618b77058b3ec8d7d381a7dd8d))

## [0.14.0](https://github.com/egose/aiproxy/compare/v0.13.0...v0.14.0) (2026-08-10)

### Features

* surface upstream stream errors in logs ([06598c4](https://github.com/egose/aiproxy/commit/06598c46c0569532107f66e24be66f6cb6049940))

## [0.13.0](https://github.com/egose/aiproxy/compare/v0.12.0...v0.13.0) (2026-08-09)

### Features

* **website:** add per-config daemon state and lifecycle verification ([1b783cb](https://github.com/egose/aiproxy/commit/1b783cb1c3ad9689ec56f3244960e26dc26af21e))
* **website:** validate upstream settings and preserve request fields ([eba114b](https://github.com/egose/aiproxy/commit/eba114b5a11ecf1ec50f0c251962ad364efb32a7))

## [0.12.0](https://github.com/egose/aiproxy/compare/v0.11.2...v0.12.0) (2026-08-08)

### Features

* increase upstream header timeout ([4660777](https://github.com/egose/aiproxy/commit/466077796cb16d01298a966c97561de068cc1793))

## [0.11.2](https://github.com/egose/aiproxy/compare/v0.11.1...v0.11.2) (2026-08-08)

### Bug Fixes

* increase upstream header timeout ([cbe9b48](https://github.com/egose/aiproxy/commit/cbe9b48fac8c4cf19813b87bf2c9f86ffcc59ee5))

### Documentation

* add codebase health remediation plan ([849d9ef](https://github.com/egose/aiproxy/commit/849d9efa412cbe9c59e466455797424e5d0fe9ae))

## [0.11.1](https://github.com/egose/aiproxy/compare/v0.11.0...v0.11.1) (2026-08-03)

### Bug Fixes

* use dashboard token for snapshot fetch and lower dashboard response logs ([b01c070](https://github.com/egose/aiproxy/commit/b01c07093a9db55886a6a099e40134b732acb3c8))

## [0.11.0](https://github.com/egose/aiproxy/compare/v0.10.1...v0.11.0) (2026-08-03)

### Features

* support optional dashboard tokens with persisted fallback ([2ee55cc](https://github.com/egose/aiproxy/commit/2ee55cc27815b29eba9b1469644f10969936e3a7))

## [0.10.1](https://github.com/egose/aiproxy/compare/v0.10.0...v0.10.1) (2026-08-03)

## [0.10.0](https://github.com/egose/aiproxy/compare/v0.9.0...v0.10.0) (2026-08-03)

### Features

* add daemon and dashboard commands ([dddf201](https://github.com/egose/aiproxy/commit/dddf201abaa2eca4527e99db5fc93f83e24ca2c8))
* wire dashboard snapshots through server and remote adapters ([50c875b](https://github.com/egose/aiproxy/commit/50c875b0c8c7f3f1a6383fe621f06de5fc9fb315))

## [0.9.0](https://github.com/egose/aiproxy/compare/v0.8.0...v0.9.0) (2026-08-03)

### Features

* add buffered dashboard logs and log viewer ([f835c74](https://github.com/egose/aiproxy/commit/f835c7489474bc6b0bbe280f7c139de6ffa0fe11))

## [0.8.0](https://github.com/egose/aiproxy/compare/v0.7.0...v0.8.0) (2026-08-03)

### Features

* add interactive dashboard and usage accounting ([f8c6c8b](https://github.com/egose/aiproxy/commit/f8c6c8b111638dab7b0711571ef0915b9429bc6d))

## [0.7.0](https://github.com/egose/aiproxy/compare/v0.6.0...v0.7.0) (2026-08-01)

### Features

* add interactive validation for configure prompts ([4596504](https://github.com/egose/aiproxy/commit/459650470a877a73a3375e0e78b824de851d8195))

## [0.6.0](https://github.com/egose/aiproxy/compare/v0.5.0...v0.6.0) (2026-08-01)

### Features

* **website:** add configurable alias retry status codes ([7ed97ec](https://github.com/egose/aiproxy/commit/7ed97eca77e5341abd9146c3355e64b50332a59f))

### Documentation

* clarify provider identity and display name fields ([f11c4f5](https://github.com/egose/aiproxy/commit/f11c4f5015d0f0b4094107088210ea0122dc4bc4))

## [0.5.0](https://github.com/egose/aiproxy/compare/v0.4.0...v0.5.0) (2026-07-31)

### Features

* expand configuration wizard capabilities and validation ([3e4962e](https://github.com/egose/aiproxy/commit/3e4962e3ccfa8acdf4846b84913fa5209b9e2d59))

## [0.4.0](https://github.com/egose/aiproxy/compare/v0.3.0...v0.4.0) (2026-07-29)

### Features

* **website:** add configurable logging and access logs ([b161f87](https://github.com/egose/aiproxy/commit/b161f87e5c431d5792d56e1d93103953eb0b6348))

## [0.3.0](https://github.com/egose/aiproxy/compare/v0.2.0...v0.3.0) (2026-07-29)

### Features

* allow slash-separated provider model names ([11dbf66](https://github.com/egose/aiproxy/commit/11dbf668962e4c0be56b12e6118058a9152f0e83))
* normalize upstream errors into JSON responses ([d86e9ad](https://github.com/egose/aiproxy/commit/d86e9ada191edc626a485322ef9332fa88761872))

## [0.2.0](https://github.com/egose/aiproxy/compare/v0.1.0...v0.2.0) (2026-07-29)

### Features

* **website:** add interactive config wizard and refresh command examples ([3b92ae0](https://github.com/egose/aiproxy/commit/3b92ae0ce151cc60b0f7aa03b6f9c5f93ed13b2e))

## [0.1.0](https://github.com/egose/aiproxy/compare/v0.0.4...v0.1.0) (2026-07-29)

### Features

* **website:** add default config paths and example subcommands ([499af0b](https://github.com/egose/aiproxy/commit/499af0b8749d6afcd1d9c2b57a29daaa1ddb0ae4))

### Documentation

* **website:** document default config locations and CLI examples ([2e3ddec](https://github.com/egose/aiproxy/commit/2e3ddec6d69a411713c6a34fe059e4eee613f4a5))

## [0.0.4](https://github.com/egose/aiproxy/compare/c3b0146ff893f3a43bf76d10fcec56a37fc0389f...v0.0.4) (2026-07-29)

### Features

* add audio capability constants for transcription and speech ([bf3d3bc](https://github.com/egose/aiproxy/commit/bf3d3bc1fcd5e9dd9789e51e8b411cbd7347a8b3))
* add audio speech support for openai providers ([6723d58](https://github.com/egose/aiproxy/commit/6723d58bf6576097bb8d894ebddcfaedb7442da4))
* add billing usage endpoint for aggregated summaries ([e85b0ef](https://github.com/egose/aiproxy/commit/e85b0ef3cac393b160182ebb673d052dcb1a1622))
* add cli entrypoint with serve, validate, and version commands ([88089ba](https://github.com/egose/aiproxy/commit/88089baf500270c43fee17314407310190d83b8f))
* add download, install, and release listing scripts ([f548049](https://github.com/egose/aiproxy/commit/f54804943fb3ac306cbe693216546dbdbc1b3435))
* add explicit audio capability support for OpenAI routes ([c2f8a89](https://github.com/egose/aiproxy/commit/c2f8a89f52cfe690d4574b4a091f6b5d09ea605d))
* add image generation and audio transcription routing ([2840689](https://github.com/egose/aiproxy/commit/28406897a575a21d37488465d84dfe7812af88a7))
* add in-process usage accounting and metrics ([cd40ba7](https://github.com/egose/aiproxy/commit/cd40ba7dfa39a6699c6b43a359922f475474a16f))
* add live config reload and extend metrics coverage ([c3b0146](https://github.com/egose/aiproxy/commit/c3b0146ff893f3a43bf76d10fcec56a37fc0389f))
* add local auth rate limiting and provider health tracking ([480960b](https://github.com/egose/aiproxy/commit/480960b96b1716917cfa29ef6cde10eb927c2fe3))
* add redis-backed provider health sharing ([58371fa](https://github.com/egose/aiproxy/commit/58371fa9e4c2d473dbab6d67f9c527801e6b42e1))
* add request safety, auth filtering, and provider health improvements ([86ba20f](https://github.com/egose/aiproxy/commit/86ba20fd58e4868c2f7c22bdd498857c3e3beaf8))
* add static client tenants and model allow lists ([29fbbcf](https://github.com/egose/aiproxy/commit/29fbbcf87073b4edf4ab7921c214509fecd56146))
* support streaming responses for anthropic and gemini providers ([77e35b3](https://github.com/egose/aiproxy/commit/77e35b33859791b40e770931c001cedf9df18d34))
* **website:** add retention pruning to aggregated usage summaries ([49b1001](https://github.com/egose/aiproxy/commit/49b100176bd846293e673e793e44c84382aec2cd))
* **website:** add reusable upstream execution and improve provider streaming handling ([93a9fc4](https://github.com/egose/aiproxy/commit/93a9fc45a98ad6b3662fc6a177bf8be06a181e02))
* **website:** launch Docusaurus documentation site and publishing workflow ([b75d0f1](https://github.com/egose/aiproxy/commit/b75d0f1e3c7cabedf4eb57d0797bcac7185eb458))
* **website:** refresh website docs homepage and styling ([bae25e8](https://github.com/egose/aiproxy/commit/bae25e8eb881a5111be80654bac53fce8d104c98))

### Bug Fixes

* archive build outputs from target directory ([473d28c](https://github.com/egose/aiproxy/commit/473d28cd87b8f4defb6b02fcf2aa86e7d9b69216))
* disable trivy in publish workflow ([7178a80](https://github.com/egose/aiproxy/commit/7178a80b8b0ae61e5ffe876c2c72a6d8e4d2c171))

### Documentation

* document billing usage API in guides and overview ([db60d78](https://github.com/egose/aiproxy/commit/db60d782772e66899d311a9b0b73cc144485219a))
* document static client tenancy and model restrictions ([681e5e2](https://github.com/egose/aiproxy/commit/681e5e244337b6c95e891f117f8d2418a5d1cf7f))
* update capability lists for audio transcription and speech ([38ac2f4](https://github.com/egose/aiproxy/commit/38ac2f4b5887d4837b49a50e0335961f7b01aaab))
* update docs for audio speech availability ([ff892ca](https://github.com/egose/aiproxy/commit/ff892ca5fc02004cd32a9dec37d29b021a7776ef))
* update health and accounting docs ([18b9414](https://github.com/egose/aiproxy/commit/18b9414ade356c1341ec0a443d68ff23c925f44d))
