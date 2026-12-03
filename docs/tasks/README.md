# Task records

The dated plans contain the original requirements and verification evidence. The follow-ups below still have work outstanding.

## Blocked

- [LWR-01: Diagnose the deployment path](20261114-104925-long-wait-upstream-resilience.md#task-lwr-01-investigate-a-deployments-constrained-connection-path) and
  [LWR-02: Measure streaming gaps](20261114-104925-long-wait-upstream-resilience.md#task-lwr-02-measure-whether-streaming-keeps-bytes-flowing)
  need sanitized request evidence and measurements from the operator of the affected deployment.

## Deferred

- [LWR-03: Apply an intermediary remedy](20261114-104925-long-wait-upstream-resilience.md#task-lwr-03-apply-an-evidence-backed-intermediary-configuration-remedy)
  depends on LWR-01 identifying the cause and the operator authorizing the change.
- [LWR-04: Early SSE heartbeat](20261114-104925-long-wait-upstream-resilience.md#task-lwr-04-define-and-implement-an-optional-early-sse-heartbeat-mode) and
  [LWR-05: Bounded streaming bridge](20261114-104925-long-wait-upstream-resilience.md#task-lwr-05-define-and-implement-an-optional-bounded-streaming-bridge)
  are alternatives to the shipped peer deferred transport and would require a new decision to pursue.
- [COPILOT-LIVE-01: Verify live GitHub Copilot compatibility](20260927-102347-copilot-live-compatibility.md#task-copilot-live-01-establish-real-client-and-account-compatibility)
  requires maintainer authorization, a maintainer-controlled OAuth application, and an eligible account. Existing verification uses mocks.
