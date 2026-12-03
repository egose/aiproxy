#!/usr/bin/env bash
set -euo pipefail

root=${1:-$(pwd)}

public_expected=$(cat <<'EOF'
| Surface | `openai` | `openai-compatible` | `anthropic` | `gemini` | `opencode-zen` | `opencode-go` | `github-copilot` | `zenmux` | `openrouter` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `GET /v1/models` | Proxy-owned | Proxy-owned | Proxy-owned | Proxy-owned | Proxy-owned | Proxy-owned | Proxy-owned | Proxy-owned | Proxy-owned |
| `GET /v1/billing/usage` | Proxy-owned local usage accounting | Proxy-owned local usage accounting | Proxy-owned local usage accounting | Proxy-owned local usage accounting | Proxy-owned local usage accounting | Proxy-owned local usage accounting | Proxy-owned local usage accounting | Proxy-owned local usage accounting | Proxy-owned local usage accounting |
| `GET /metrics` | Proxy-owned Prometheus metrics | Proxy-owned Prometheus metrics | Proxy-owned Prometheus metrics | Proxy-owned Prometheus metrics | Proxy-owned Prometheus metrics | Proxy-owned Prometheus metrics | Proxy-owned Prometheus metrics | Proxy-owned Prometheus metrics | Proxy-owned Prometheus metrics |
| `POST /v1/chat/completions` | JSON and SSE | JSON and SSE | JSON and SSE translated | JSON and SSE translated | JSON and SSE native or translated subset | JSON and SSE native or translated subset | JSON and SSE | JSON and SSE | JSON and SSE |
| `POST /v1/messages` | No | No | JSON and SSE | No | JSON and SSE native (messages protocol only) | JSON and SSE native (messages protocol only) | JSON and SSE (explicit opt-in) | No | No |
| `POST /v1/embeddings` | Yes | Yes | No | Yes | No | No | No | Yes | Yes |
| `POST /v1/responses` | JSON and SSE | JSON and SSE | JSON and SSE translated subset | JSON and SSE translated subset | JSON and SSE native or translated subset | JSON and SSE native or translated subset | JSON and SSE (explicit opt-in) | JSON and SSE | JSON and SSE |
| `POST /v1/images/generations` | Yes | Yes | No | No | No | No | No | Yes | Yes |
| `POST /v1/audio/transcriptions` | Yes | Yes | No | No | No | No | No | Yes | Yes |
| `POST /v1/audio/speech` | Yes | Yes | No | No | No | No | No | Yes | Yes |
EOF
)

capability_expected=$(cat <<'EOF'
| Provider type | Default capabilities when omitted | Additional supported capabilities |
| --- | --- | --- |
| `openai` | `chat`, `responses`, `embeddings` | `images`, `audio_transcriptions`, `audio_speech` |
| `openai-compatible` | `chat`, `responses`, `embeddings` | `images`, `audio_transcriptions`, `audio_speech` |
| `anthropic` | `chat`, `responses`, `messages` | None |
| `gemini` | `chat`, `responses` | `embeddings` |
| `opencode-zen` | `chat`, `responses`, `messages`, or more (by protocol) | None |
| `opencode-go` | `chat`, `responses`, `messages`, or more (by protocol) | None |
| `github-copilot` | `chat` | `responses`, `messages` |
| `zenmux` | `chat`, `responses`, `embeddings` | `images`, `audio_transcriptions`, `audio_speech` |
| `openrouter` | `chat`, `responses`, `embeddings` | `images`, `audio_transcriptions`, `audio_speech` |
EOF
)

normalize_table_block() {
  awk '
    {
      gsub(/^[[:space:]]+|[[:space:]]+$/, "")
      if ($0 == "") next

      n = split($0, cells, /\|/)
      start = 1
      end = n
      if (cells[start] ~ /^[[:space:]]*$/) start++
      if (cells[end] ~ /^[[:space:]]*$/) end--

      out = "|"
      for (i = start; i <= end; i++) {
        cell = cells[i]
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", cell)
        if (cell ~ /^:?-{3,}:?$/) cell = "---"
        out = out " " cell " |"
      }
      print out
    }
  '
}

public_expected=$(printf '%s\n' "$public_expected" | normalize_table_block)
capability_expected=$(printf '%s\n' "$capability_expected" | normalize_table_block)

public_matrix_files=(
  AGENTS.md
  README.md
  docs/design.md
  website/docs/api-reference.md
)

capability_matrix_files=(
  AGENTS.md
  README.md
  docs/design.md
  website/docs/api-reference.md
  website/docs/providers-and-routing.md
)

extract_block() {
  local file=$1
  local name=$2
  awk "/^<!--[[:space:]]*docs-contract:${name}:start[[:space:]]*-->$/ { inside=1; next } /^<!--[[:space:]]*docs-contract:${name}:end[[:space:]]*-->$/ { inside=0; next } inside { print }" "$file"
}

for relative in "${public_matrix_files[@]}"; do
  file="$root/$relative"
  public_actual=$(extract_block "$file" public-matrix | normalize_table_block)
  if [[ "$public_actual" != "$public_expected" ]]; then
    printf 'public matrix drift in %s\n' "$relative" >&2
    exit 1
  fi
done

for relative in "${capability_matrix_files[@]}"; do
  file="$root/$relative"
  capability_actual=$(extract_block "$file" capability-matrix | normalize_table_block)
  if [[ "$capability_actual" != "$capability_expected" ]]; then
    printf 'capability matrix drift in %s\n' "$relative" >&2
    exit 1
  fi
done

printf 'documentation contract matrices match\n'
