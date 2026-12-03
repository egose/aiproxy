# GitHub Copilot default chat setup with optional native Responses and Messages.
# Hermetically verified; live GitHub compatibility unverified.
# Model names are illustrative, not confirmed available on GitHub.
# Mock-only checks (no real client/account):
# website/docs/operations.md#mock-only-copilot-verification
# The production login below contacts GitHub; it is not a mock command.
# Provision first with your own public OAuth client ID (no secret):
#   aiproxy login github-copilot --client-id YOUR_GITHUB_OAUTH_CLIENT_ID --credential copilot-main
# Never reuse another application's client ID. The login writes
# <secrets-dir>/copilot-<name>.json (0600) without editing this file.
# With multi-tenancy enabled, the web provider form offers Connect GitHub as a
# database-encrypted alternative to this sidecar (same explicit client ID).
# Restart or SIGHUP after login; this config validates only after the sidecar exists.
# Re-run login + reload on upstream 401/403, revocation, or expiry.
listener "http" "public" {
  address = ":8080"
}

auth "main" {
  mode = "none"
}

provider "github-copilot" "copilot" {
  # base_url is omitted: github-copilot defaults to
  # https://api.githubcopilot.com. An optional base_url override is a
  # transport override only and never changes auth or header behavior.
  # base_url = "http://127.0.0.1:18081"
  credential_ref {
    name = "copilot-main"
  }

  model "gpt-5.4-nano" {
    display_name = "Copilot Nano"
  }

  # Check `aiproxy models -p copilot --upstream` for an advertised /responses
  # path, then replace the placeholder and uncomment to opt in:
  # model "responses-model" {
  #   upstream_name = "YOUR_RESPONSES_MODEL_ID"
  #   capabilities = ["responses"]
  # }

  # If the upstream model advertises /v1/messages, opt in with its exact ID:
  # model "messages-model" {
  #   upstream_name = "YOUR_MESSAGES_MODEL_ID"
  #   capabilities = ["messages"]
  # }
}

alias "copilot_chat" {
  algorithm = "round_robin"

  target {
    provider = "copilot"
    model    = "gpt-5.4-nano"
  }
}
