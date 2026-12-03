"use strict";
(globalThis["webpackChunkwebsite"] = globalThis["webpackChunkwebsite"] || []).push([[177],{

/***/ 8634
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  assets: () => (/* binding */ assets),
  contentTitle: () => (/* binding */ contentTitle),
  "default": () => (/* binding */ MDXContent),
  frontMatter: () => (/* binding */ frontMatter),
  metadata: () => (/* reexport */ site_docs_providers_and_routing_md_80a_namespaceObject),
  toc: () => (/* binding */ toc)
});

;// ./.docusaurus/docusaurus-plugin-content-docs/default/site-docs-providers-and-routing-md-80a.json
const site_docs_providers_and_routing_md_80a_namespaceObject = /*#__PURE__*/JSON.parse('{"id":"providers-and-routing","title":"Providers and Routing","description":"aiproxy separates the client-facing model name from the concrete upstream target.","source":"@site/docs/providers-and-routing.md","sourceDirName":".","slug":"/providers-and-routing","permalink":"/docs/providers-and-routing","draft":false,"unlisted":false,"tags":[],"version":"current","sidebarPosition":4,"frontMatter":{"sidebar_position":4},"sidebar":"docsSidebar","previous":{"title":"Config Examples","permalink":"/docs/config-examples"},"next":{"title":"Request Examples","permalink":"/docs/request-examples"}}');
// EXTERNAL MODULE: ./node_modules/.pnpm/react@19.2.6/node_modules/react/jsx-runtime.js
var jsx_runtime = __webpack_require__(1325);
// EXTERNAL MODULE: ./node_modules/.pnpm/@mdx-js+react@3.1.1_@types+react@19.2.14_react@19.2.6/node_modules/@mdx-js/react/lib/index.js
var lib = __webpack_require__(1982);
;// ./docs/providers-and-routing.md


const frontMatter = {
	sidebar_position: 4
};
const contentTitle = 'Providers and Routing';

const assets = {

};



const toc = [{
  "value": "Public Model Names",
  "id": "public-model-names",
  "level": 2
}, {
  "value": "Direct Routing",
  "id": "direct-routing",
  "level": 2
}, {
  "value": "Alias Routing",
  "id": "alias-routing",
  "level": 2
}, {
  "value": "Alias Algorithms",
  "id": "alias-algorithms",
  "level": 2
}, {
  "value": "Failover Rules",
  "id": "failover-rules",
  "level": 2
}, {
  "value": "Scoped Encrypted Reasoning",
  "id": "scoped-encrypted-reasoning",
  "level": 2
}, {
  "value": "Conditional Recovery And Attempt Bounds",
  "id": "conditional-recovery-and-attempt-bounds",
  "level": 3
}, {
  "value": "Stripping Boundary",
  "id": "stripping-boundary",
  "level": 3
}, {
  "value": "Upstream Retry Cooldown",
  "id": "upstream-retry-cooldown",
  "level": 2
}, {
  "value": "Provider Types",
  "id": "provider-types",
  "level": 2
}, {
  "value": "OpenCode Zen And Go",
  "id": "opencode-zen-and-go",
  "level": 2
}, {
  "value": "Session And Client Requirements",
  "id": "session-and-client-requirements",
  "level": 3
}, {
  "value": "Quota Errors, Failover, And Static Catalogs",
  "id": "quota-errors-failover-and-static-catalogs",
  "level": 3
}, {
  "value": "OpenCode Client Image Input",
  "id": "opencode-client-image-input",
  "level": 3
}, {
  "value": "GitHub Copilot",
  "id": "github-copilot",
  "level": 2
}, {
  "value": "ZenMux",
  "id": "zenmux",
  "level": 2
}, {
  "value": "OpenRouter",
  "id": "openrouter",
  "level": 2
}, {
  "value": "Model Capabilities",
  "id": "model-capabilities",
  "level": 2
}, {
  "value": "<code>GET /v1/models</code> Metadata",
  "id": "get-v1models-metadata",
  "level": 2
}];
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    em: "em",
    h1: "h1",
    h2: "h2",
    h3: "h3",
    header: "header",
    li: "li",
    ol: "ol",
    p: "p",
    pre: "pre",
    strong: "strong",
    table: "table",
    tbody: "tbody",
    td: "td",
    th: "th",
    thead: "thead",
    tr: "tr",
    ul: "ul",
    ...(0,lib/* useMDXComponents */.R)(),
    ...props.components
  };
  return (0,jsx_runtime.jsxs)(jsx_runtime.Fragment, {
    children: [(0,jsx_runtime.jsx)(_components.header, {
      children: (0,jsx_runtime.jsx)(_components.h1, {
        id: "providers-and-routing",
        children: "Providers and Routing"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy"
      }), " separates the client-facing model name from the concrete upstream target."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "That separation is what allows the proxy to expose a stable public catalog while still changing providers, upstream identifiers, or pool composition over time."
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "public-model-names",
      children: "Public Model Names"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Clients use one of two forms:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.code, {
          children: "<provider-name>/<model-name>"
        }), " for direct routing"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.code, {
          children: "alias/<alias-name>"
        }), " for proxy-managed routing"]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Provider and alias names are lowercase and must not contain spaces or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/"
      }), ".\nModel names are lowercase, must not contain spaces, and may contain ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/"
      }), " when\nevery slash-separated segment follows the same lowercase name rule."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "direct-routing",
      children: "Direct Routing"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Direct requests such as ", (0,jsx_runtime.jsx)(_components.code, {
        children: "openai/gpt-4.1"
      }), " address one provider and do not fail\nover. An exact literal ", (0,jsx_runtime.jsx)(_components.code, {
        children: "model"
      }), " definition always wins, even if the caller is\ndenied, the operation is unsupported, or the upstream returns an error."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["On an exact miss, ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/configuration#model-id-passthrough",
        children: "model-ID passthrough"
      }), "\ncan admit a direct request if the enabled static provider has ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "exactly one"
      }), "\nmatching rule, the operation is declared on that rule, and the static bearer\nhas its separate grant (or the operator opted into file-only anonymous use).\nThe provider prefix selects the configured provider and its credential policy.\nOpenCode rules pin the protocol in configuration; neither the ID nor caller\nmetadata can choose a protocol or switch between Zen and Go. Body-based\nadapters send the unchanged suffix in ", (0,jsx_runtime.jsx)(_components.code, {
        children: "model"
      }), ". Gemini and Zen's ", (0,jsx_runtime.jsx)(_components.code, {
        children: "gemini"
      }), "\nprotocol instead use it as one bare ID segment in a fixed upstream path.\nRule calls use ordinary transport, including SSE where supported, and never\nfail over to a different provider, model or protocol or use peer deferred transport."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["No match, overlapping matches, or a rule the caller cannot use preserve the\nsame literal miss: ", (0,jsx_runtime.jsx)(_components.code, {
        children: "403 forbidden"
      }), " if ", (0,jsx_runtime.jsx)(_components.code, {
        children: "allowed_models"
      }), " excludes the name,\notherwise ", (0,jsx_runtime.jsx)(_components.code, {
        children: "404 model_not_found"
      }), ". Rule order, operation and grants never break\na tie. Even a match with the wrong ID shape for its protocol counts toward\nambiguity. The server logs ambiguity without exposing rule details in the\nclient response."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Rules do not discover or register upstream models. If the upstream returns\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "404"
      }), " for an unknown ID, the proxy uses its usual upstream error handling\nwithout trying another model. If the upstream later serves that ID, a matching\nrequest can work without changing or reloading the proxy configuration. The\nrule label is for grants and ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/api-reference#usage-and-scope",
        children: "unpriced usage grouping"
      }), ",\nnot a model registration. Alias targets, inherited models and peer receiver\nmodels still require literal definitions."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "alias-routing",
      children: "Alias Routing"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Aliases expose a virtual model name backed by one or more concrete targets."
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-hcl",
        children: "alias \"chat_default\" {\n  algorithm = \"round_robin\"\n\n  target {\n    provider = \"openai\"\n    model    = \"gpt-4o-mini\"\n  }\n\n  target {\n    provider = \"anthropic\"\n    model    = \"claude-sonnet\"\n  }\n}\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["When every provider exposes the same model name, the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "providers"
      }), "/", (0,jsx_runtime.jsx)(_components.code, {
        children: "model"
      }), " shorthand expands to one target per provider:"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-hcl",
        children: "alias \"chat_default\" {\n  algorithm = \"round_robin\"\n  providers = [\"primary\", \"backup\"]\n  model     = \"gpt-4o-mini\"\n}\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The shorthand cannot be combined with ", (0,jsx_runtime.jsx)(_components.code, {
        children: "target"
      }), " blocks and supports the full alias feature set (", (0,jsx_runtime.jsx)(_components.code, {
        children: "retry_status_codes"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "session_affinity"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "encrypted_reasoning"
      }), ", and ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/configuration#fixed-upstream-headers",
        children: "fixed upstream headers"
      }), ")."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Aliases are useful when you want:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "simple failover"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "pool-based routing"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "a stable client-facing model name while changing upstream inventory"
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Examples:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: (0,jsx_runtime.jsx)(_components.code, {
          children: "alias/chat_default"
        })
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: (0,jsx_runtime.jsx)(_components.code, {
          children: "alias/chat_fallback"
        })
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "alias-algorithms",
      children: "Alias Algorithms"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.code, {
          children: "round_robin"
        }), ": rotates through targets in process-local order"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.code, {
          children: "least_connections"
        }), ": picks the target with the fewest in-flight requests in the current process"]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "least_connections"
      }), " is best-effort and not coordinated across instances."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "If you run multiple proxy instances, each instance makes its own routing decision locally."
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "failover-rules",
      children: "Failover Rules"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Alias requests retry the next target when the selected target fails with:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "transport errors"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "timeouts"
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["upstream responses whose status code is listed in ", (0,jsx_runtime.jsx)(_components.code, {
          children: "retry_status_codes"
        })]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["By default ", (0,jsx_runtime.jsx)(_components.code, {
        children: "retry_status_codes"
      }), " is ", (0,jsx_runtime.jsx)(_components.code, {
        children: "[\"500\", \"502\", \"503\", \"504\"]"
      }), ", so only those common ", (0,jsx_runtime.jsx)(_components.code, {
        children: "5xx"
      }), " responses trigger status-based failover. Add codes like ", (0,jsx_runtime.jsx)(_components.code, {
        children: "\"429\""
      }), " to also retry on rate-limited responses."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Alias requests do not fail over on other upstream ", (0,jsx_runtime.jsx)(_components.code, {
        children: "4xx"
      }), " responses. Outside the\nconditional same-target reasoning recovery below, those are returned to the client as-is."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "This avoids masking client-side request problems as routing problems."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Retryable ", (0,jsx_runtime.jsx)(_components.code, {
        children: "4xx"
      }), " statuses are an alias failover policy only. They do not mark the provider unhealthy; provider health is mutated by transport/upstream request errors and upstream ", (0,jsx_runtime.jsx)(_components.code, {
        children: "5xx"
      }), " responses."]
    }), "\n", (0,jsx_runtime.jsx)("a", {
      id: "alias-encrypted-reasoning"
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "scoped-encrypted-reasoning",
      children: "Scoped Encrypted Reasoning"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Clients may replay caller-bound opaque history (", (0,jsx_runtime.jsx)(_components.code, {
        children: "encrypted_content"
      }), ", signatures,\nredacted thinking) that another credential cannot use. Optional\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "encrypted_reasoning"
      }), " blocks at root/provider/model/alias scope control this for\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "POST /v1/chat/completions"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "POST /v1/responses"
      }), ", including direct requests.\nNative ", (0,jsx_runtime.jsx)(_components.code, {
        children: "POST /v1/messages"
      }), ", embeddings, images and audio are unaffected."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Direct precedence is ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "model → provider → root → built-ins"
      }), "; alias precedence\nadds an ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "explicit alias"
      }), " first, otherwise resolves the selected target's\npolicy. Missing blocks inherit. Empty blocks reset to passthrough ", (0,jsx_runtime.jsx)(_components.code, {
        children: "true"
      }), ",\nmismatch ", (0,jsx_runtime.jsx)(_components.code, {
        children: "\"fail\""
      }), " and built-in patterns. All blocks replace wholesale, so\nomitted members use built-ins, not lower-layer values. See the\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/configuration#scoped-encrypted-reasoning",
        children: "full validated example and pattern bounds"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "For example, add this explicit alias to that full example:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-hcl",
        metastring: "title=\"reasoning-alias.hcl\"",
        children: "alias \"routing_recovery\" {\n  algorithm = \"round_robin\"\n  encrypted_reasoning {\n    on_caller_mismatch = \"strip_and_retry\"\n  }\n  target {\n    provider = \"primary\"\n    model    = \"chat\"\n  }\n  target {\n    provider = \"secondary\"\n    model    = \"chat\"\n  }\n}\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "conditional-recovery-and-attempt-bounds",
      children: "Conditional Recovery And Attempt Bounds"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["With passthrough enabled and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "on_caller_mismatch = \"strip_and_retry\""
      }), ", recovery\nrequires ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "all"
      }), " of:"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.ol, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["An ordinary non-streaming upstream ", (0,jsx_runtime.jsx)(_components.strong, {
          children: "400"
        }), " response, before downstream commitment."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Raw opaque markers in the submitted request (", (0,jsx_runtime.jsx)(_components.code, {
          children: "encrypted_content"
        }), ",\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "redacted_thinking"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "redacted_content"
        }), ", or ", (0,jsx_runtime.jsx)(_components.code, {
          children: "\"signature\""
        }), ")."]
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "A configured case-insensitive substring in the first 64 KiB of successfully\ndecoded response text."
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "A supported stripping rewrite that actually changes the request, with the\nrequest context and any peer execution budget still live."
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["It retries the ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "same provider, credential, endpoint, upstream model and\nprotocol"
      }), ", under the same request context. Marker presence alone or a matching\nmessage alone is insufficient. An immediate ordinary 400 response to a\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "stream: true"
      }), " request can qualify; an established SSE stream is ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "never"
      }), "\nretried. Unrelated/non-400 errors, peer submit/poll/replay/control outcomes,\ncancellation, exhausted budgets and unchanged rewrites cannot authorize recovery.\nDefinite terminal peer inference results remain subject to these gates."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.strong, {
          children: "Direct:"
        }), " at most ", (0,jsx_runtime.jsx)(_components.strong, {
          children: "2"
        }), " inference attempts; no target change, alias\ncooldown lookup/write, or alias failover."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.strong, {
          children: "Alias with N normally attempted targets:"
        }), " at most ", (0,jsx_runtime.jsx)(_components.strong, {
          children: "N + 1"
        }), " inference\nattempts. The single extra recovery is shared across the entire request,\nnot replenished per target; ordinary failover remains governed by\ntransport errors/timeouts/", (0,jsx_runtime.jsx)(_components.code, {
          children: "retry_status_codes"
        }), "."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.strong, {
          children: "Explicit alias policy:"
        }), " once stripped, that body stays stripped through\nnormal failover, including pre-stripping. An empty alias block is still explicit."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.strong, {
          children: "No alias policy:"
        }), " each selected target starts from the immutable admitted\n(already ingress-guardrailed, when configured) original body. A target's\nstripping cannot suppress a later target's passthrough override. The one\nrecovery allowance is still shared."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsxs)(_components.strong, {
          children: [(0,jsx_runtime.jsx)(_components.code, {
            children: "passthrough = false"
          }), ":"]
        }), " pre-strip before the first covered inference\nattempt; it adds no recovery call and consumes none of that allowance.\nNormal alias failover may still make multiple calls."]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Inspection accepts gzip/x-gzip, raw deflate, Brotli and zstd, up to four\nContent-Encoding entries, 256 bytes of encoding metadata, and 1 MiB of decoded\ndata per layer; zstd windows are capped at 1 MiB. Unsupported, corrupt or\nover-budget encodings skip recovery. If recovery is not performed, inspection\npreserves the original response bytes/headers; ordinary alias failover may\nstill discard that response under its separate rules."
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "stripping-boundary",
      children: "Stripping Boundary"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The existing helper retains ordinary message text and tool history, but removes\nsupported opaque items ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "and"
      }), " typed unsigned thinking/reasoning items and chat\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "reasoning"
      }), "/", (0,jsx_runtime.jsx)(_components.code, {
        children: "reasoning_content"
      }), " fields. Recovery's raw opaque-marker gate does\nnot require a signature on every removed item; pre-stripping does not require\nthat gate at all. This can lose reasoning continuity even for the original\ncredential. It neither decrypts outputs nor guarantees preservation of every\nplaintext reasoning summary. With no policy anywhere, built-ins preserve the\nexisting no-recovery behavior."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "upstream-retry-cooldown",
      children: "Upstream Retry Cooldown"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Alias targets additionally honor upstream retry advice as a cross-request cooldown, so a throttled upstream is not called again until its deadline expires."
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Identity: each deadline is keyed by ", (0,jsx_runtime.jsx)(_components.code, {
          children: "(alias, provider, model)"
        }), ", alias-local\nand shared across that alias's operations. Direct ", (0,jsx_runtime.jsx)(_components.code, {
          children: "<provider>/<model>"
        }), "\nrequests never consult or populate cooldown state and never fail over."]
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "Triggers: any alias-target response carrying valid advice records or extends\na deadline, regardless of status. Successes are still returned normally;\nadvice affects future selection only. Transport errors without a response,\npre-I/O validation errors, and client-canceled contexts record nothing."
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Parsing and precedence: a valid positive-integer ", (0,jsx_runtime.jsx)(_components.code, {
          children: "retry-after-ms"
        }), " wins;\notherwise standard ", (0,jsx_runtime.jsx)(_components.code, {
          children: "Retry-After"
        }), " (delay-seconds, then HTTP-date) is used;\notherwise exhausted Meta quota (", (0,jsx_runtime.jsx)(_components.code, {
          children: "x-ratelimit-remaining-tokens"
        }), " or\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "x-ratelimit-remaining-requests"
        }), " of ", (0,jsx_runtime.jsx)(_components.code, {
          children: "0"
        }), ") cools for 60s since those headers\ncarry no reset time. Header names are case-insensitive; the first valid\nvalue wins per header. Zero, malformed, past, or unrepresentable (overflow)\nvalues record no cooldown from that header, falling back to the next source.\nThere is no configured maximum duration, only overflow protection."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Selection: cooling targets are excluded alongside already-tried targets for\nboth ", (0,jsx_runtime.jsx)(_components.code, {
          children: "round_robin"
        }), " and ", (0,jsx_runtime.jsx)(_components.code, {
          children: "least_connections"
        }), ", rechecked before dispatch.\nExpired advice no longer excludes a target."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["All-cooling response: when every pool target has an active cooldown and no\nresponse has been committed, the proxy returns a generated JSON ", (0,jsx_runtime.jsx)(_components.code, {
          children: "429"
        }), "\n(", (0,jsx_runtime.jsx)(_components.code, {
          children: "type: upstream_rate_limited"
        }), ") with both ", (0,jsx_runtime.jsx)(_components.code, {
          children: "Retry-After"
        }), " (ceiling seconds,\nmin 1) and ", (0,jsx_runtime.jsx)(_components.code, {
          children: "retry-after-ms"
        }), " (ceiling milliseconds, min 1) computed from the\nsame earliest ", (0,jsx_runtime.jsx)(_components.em, {
          children: "remaining"
        }), " delay (", (0,jsx_runtime.jsx)(_components.code, {
          children: "deadline - now"
        }), "), so clients are never told\nto retry early. The stored deadline uses the original delay; the response\nuses the remaining delay. Zero upstream calls occur and skipped targets gain\nno upstream attribution. A mixed pool of cooling plus otherwise-unhealthy\ntargets keeps the existing exhaustion behavior instead of synthetic ", (0,jsx_runtime.jsx)(_components.code, {
          children: "429"
        }), "."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Terminal policy: a retryable failure (per that alias's ", (0,jsx_runtime.jsx)(_components.code, {
          children: "retry_status_codes"
        }), ")\nthat newly cools the last eligible target is discarded and becomes synthetic\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "429"
        }), " immediately. A success or non-retryable error is always returned\nverbatim even when its advice completes all-cooling coverage; only subsequent\nrequests observe synthetic ", (0,jsx_runtime.jsx)(_components.code, {
          children: "429"
        }), "."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Lifetime and reload: cooldown state is process-local with no Redis sharing,\npersistence, or cross-process coordination (like ", (0,jsx_runtime.jsx)(_components.code, {
          children: "least_connections"
        }), ", each\ninstance decides locally). Effective identity additionally includes resolved\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "base_url"
        }), ", credential, upstream model, and protocol; deadlines survive\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "SIGHUP"
        }), " for fingerprint-unchanged targets (algorithm and\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "retry_status_codes"
        }), " changes do not invalidate them), are dropped for\nremoved/changed targets, and are untouched by failed reloads. In-flight\nrequests admitted before advice arrives cannot be retroactively prevented."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Cooldown never marks providers unhealthy and never adds ", (0,jsx_runtime.jsx)(_components.code, {
          children: "429"
        }), " to\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "retry_status_codes"
        }), " on its own."]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "provider-types",
      children: "Provider Types"
    }), "\n", (0,jsx_runtime.jsxs)(_components.table, {
      children: [(0,jsx_runtime.jsx)(_components.thead, {
        children: (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.th, {
            children: "Provider type"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Behavior"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Notes"
          })]
        })
      }), (0,jsx_runtime.jsxs)(_components.tbody, {
        children: [(0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "openai"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Pass-through OpenAI adapter"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Sends OpenAI-style requests upstream"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "openai-compatible"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Pass-through compatible adapter"
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Requires ", (0,jsx_runtime.jsx)(_components.code, {
              children: "base_url"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "anthropic"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Translated + native messages"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Supports chat, responses and native messages"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "gemini"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Translated provider-native adapter"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Supports chat, responses, and embeddings"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "opencode-zen"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Native or translated, per protocol"
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Requires per-model ", (0,jsx_runtime.jsx)(_components.code, {
              children: "protocol"
            }), "; Zen service"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "opencode-go"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Native or translated, per protocol"
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Requires per-model ", (0,jsx_runtime.jsx)(_components.code, {
              children: "protocol"
            }), "; Go service"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "github-copilot"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Native pass-through"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Device-flow login; chat by default, per-model Responses and Messages opt-ins (mock-verified)"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "zenmux"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Pass-through OpenAI adapter"
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Defaults to ", (0,jsx_runtime.jsx)(_components.code, {
              children: "https://zenmux.ai/api/v1"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "openrouter"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Pass-through OpenAI adapter"
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Defaults to ", (0,jsx_runtime.jsx)(_components.code, {
              children: "https://openrouter.ai/api/v1"
            })]
          })]
        })]
      })]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["For ", (0,jsx_runtime.jsx)(_components.code, {
        children: "openai"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "openai-compatible"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "zenmux"
      }), ", and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "openrouter"
      }), ", the proxy stays close to pass-through behavior. For translated providers, the proxy maps between the public OpenAI-style contract and the provider-native request and response shape."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Apart from explicitly configured ingress guardrails and reasoning stripping,\npass-through providers preserve request JSON values and unknown extension fields,\nrewriting the top-level ", (0,jsx_runtime.jsx)(_components.code, {
        children: "model"
      }), " before forwarding. Malformed JSON, non-object\nJSON bodies, and duplicate top-level ", (0,jsx_runtime.jsx)(_components.code, {
        children: "model"
      }), " keys are rejected. Rule calls\nhave additional ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/api-reference#direct-model-id-passthrough",
        children: "selector checks"
      }), ";\nthose checks do not change literal or alias payload handling."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Translated providers intentionally support a conservative OpenAI-style request subset. Unsupported top-level controls such as ", (0,jsx_runtime.jsx)(_components.code, {
        children: "tools"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "tool_choice"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "response_format"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "logprobs"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "parallel_tool_calls"
      }), ", and unknown extension fields are rejected with ", (0,jsx_runtime.jsx)(_components.code, {
        children: "invalid_request"
      }), " instead of being silently dropped."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Translated chat completions support these top-level request fields: ", (0,jsx_runtime.jsx)(_components.code, {
        children: "model"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "messages"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "max_tokens"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "temperature"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "top_p"
      }), ", and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "stream"
      }), ". Message roles are limited to ", (0,jsx_runtime.jsx)(_components.code, {
        children: "system"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "user"
      }), ", and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "assistant"
      }), ", and content may be text or arrays of text parts."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Translated responses support these top-level request fields: ", (0,jsx_runtime.jsx)(_components.code, {
        children: "model"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "input"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "instructions"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "max_output_tokens"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "temperature"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "top_p"
      }), ", and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "stream"
      }), ". Input may be a string or an array of message items with text content."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Gemini translated embeddings support these top-level request fields: ", (0,jsx_runtime.jsx)(_components.code, {
        children: "model"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "input"
      }), ", and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "dimensions"
      }), ". Input may be a string or an array of strings."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "opencode-zen-and-go",
      children: "OpenCode Zen And Go"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "opencode-zen"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "opencode-go"
      }), " share one adapter behind two explicit types.\nThe type selects the service, never the URL or credential:"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.code, {
          children: "opencode-zen"
        }), " defaults to ", (0,jsx_runtime.jsx)(_components.code, {
          children: "https://opencode.ai/zen/v1"
        })]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.code, {
          children: "opencode-go"
        }), " defaults to ", (0,jsx_runtime.jsx)(_components.code, {
          children: "https://opencode.ai/zen/go/v1"
        })]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "base_url"
      }), " is an optional transport override only (same absolute-URL and\nloopback rules as other providers). An override never reclassifies the\nservice: auth, header, and protocol behavior stay type-driven."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Every literal model and passthrough rule declares a required ", (0,jsx_runtime.jsx)(_components.code, {
        children: "protocol"
      }), ":"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.table, {
      children: [(0,jsx_runtime.jsx)(_components.thead, {
        children: (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.th, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "protocol"
            })
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Upstream request"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Serves public operations"
          })]
        })
      }), (0,jsx_runtime.jsxs)(_components.tbody, {
        children: [(0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "POST <base>/chat/completions"
            }), ", model rewrite, JSON/SSE pass-through"]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), " only"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "POST <base>/responses"
            }), ", model rewrite, JSON/SSE pass-through"]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            }), " only"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "messages"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "POST <base>/messages"
            }), ", model rewrite, JSON/SSE native passthrough (plus Messages translation subset for chat/responses)"]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            }), " and ", (0,jsx_runtime.jsx)(_components.code, {
              children: "messages"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "gemini"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "POST <base>/models/<upstream>:generateContent"
            }), " (JSON) / ", (0,jsx_runtime.jsx)(_components.code, {
              children: ":streamGenerateContent?alt=sse"
            }), " (SSE); Zen only"]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), " and ", (0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            })]
          })]
        })]
      })]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["A public operation the declared protocol does not serve is rejected before\nupstream I/O, as are ", (0,jsx_runtime.jsx)(_components.code, {
        children: "embeddings"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "images"
      }), ", and audio operations on both\nOpenCode types. A rule must also list the operation in ", (0,jsx_runtime.jsx)(_components.code, {
        children: "capabilities"
      }), "; it\ndoes not inherit a model's protocol or defaults. The same model name may use\ndifferent protocols per service (for example ", (0,jsx_runtime.jsx)(_components.code, {
        children: "minimax-m3"
      }), ", which uses ", (0,jsx_runtime.jsx)(_components.code, {
        children: "chat"
      }), "\non Zen and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "messages"
      }), " on Go), so routing comes from explicit configuration,\nnever from the model name. There is no generic ", (0,jsx_runtime.jsx)(_components.code, {
        children: "opencode"
      }), " type."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "session-and-client-requirements",
      children: "Session And Client Requirements"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Every upstream request sends ", (0,jsx_runtime.jsx)(_components.code, {
        children: "User-Agent: aiproxy/<version>"
      }), " unless the\nprovider declares a ", (0,jsx_runtime.jsx)(_components.code, {
        children: "user_agent"
      }), " override (any provider type, validated as\n1-256 printable ASCII characters) or sets ", (0,jsx_runtime.jsx)(_components.code, {
        children: "forward_user_agent = true"
      }), " to\nforward the inbound caller value on live inference requests; the\ninbound ", (0,jsx_runtime.jsx)(_components.code, {
        children: "User-Agent"
      }), " is never forwarded implicitly, so matching a first-party\nclient fingerprint is always an explicit operator choice. Both\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "opencode-zen"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "opencode-go"
      }), " additionally send ", (0,jsx_runtime.jsx)(_components.code, {
        children: "x-opencode-session"
      }), " for\nprompt caching: a caller-supplied ", (0,jsx_runtime.jsx)(_components.code, {
        children: "x-opencode-session"
      }), " is forwarded as-is when it is 1-128\ncharacters of ", (0,jsx_runtime.jsx)(_components.code, {
        children: "[A-Za-z0-9_-]"
      }), "; otherwise the caller's ", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Session-Id"
      }), " is adopted\nwhen valid, and only then does the proxy generate a fresh\nper-request ", (0,jsx_runtime.jsx)(_components.code, {
        children: "ses_"
      }), " + 128-bit hex ID. A caller-supplied ", (0,jsx_runtime.jsx)(_components.code, {
        children: "x-opencode-client"
      }), "\nis forwarded under the same validity rule and omitted otherwise. Missing or invalid values never fail the\nrequest and never create shared cross-client state. No other inbound headers\nor credentials are forwarded."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "quota-errors-failover-and-static-catalogs",
      children: "Quota Errors, Failover, And Static Catalogs"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Direct ", (0,jsx_runtime.jsx)(_components.code, {
        children: "<provider>/<model>"
      }), " requests never cross services: a request for\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "zen/glm-5.3"
      }), " either reaches Zen or fails with a clear error. Upstream Go\nquota/limit errors are returned to the client like any other upstream error;\nonly explicitly configured aliases retry another target, for example an alias\nspanning ", (0,jsx_runtime.jsx)(_components.code, {
        children: "zen"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "go"
      }), " targets. The upstream console setting that spends Zen\nbalance past Go limits is an account setting, not permission for the proxy to\nreroute requests. Model catalogs are static configuration validated at load;\nthe proxy performs no runtime catalog sync and advertises no universal model\nsupport beyond what is configured."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "opencode-client-image-input",
      children: "OpenCode Client Image Input"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["When OpenCode uses the proxy as a custom OpenAI-compatible provider, image\nhandling is decided client-side before any proxy I/O. If the OpenCode model\nentry lacks image input, OpenCode replaces the attachment with\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "ERROR: Cannot read \"image.png\" (this model does not support image input). Inform the user."
      }), ",\nwhich the model then paraphrases as ", (0,jsx_runtime.jsx)(_components.code, {
        children: "I can't read image.png ..."
      }), ". This text is\nneither a proxy error nor an upstream refusal; no image bytes leave the client."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Declare vision explicitly in ", (0,jsx_runtime.jsx)(_components.code, {
        children: "opencode.json"
      }), " for each proxied vision model:"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-json",
        children: "\"provider\": {\n  \"aiproxy\": {\n    \"npm\": \"@ai-sdk/openai-compatible\",\n    \"api\": \"http://localhost:8080/v1\",\n    \"models\": {\n      \"zen/muse-spark-1.3-contributor-free\": {\n        \"modalities\": { \"input\": [\"text\", \"image\"], \"output\": [\"text\"] }\n      }\n    }\n  }\n}\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Proxy notes: ", (0,jsx_runtime.jsx)(_components.code, {
        children: "chat"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "responses"
      }), " protocols are native pass-through and\npreserve ", (0,jsx_runtime.jsx)(_components.code, {
        children: "image_url"
      }), "/", (0,jsx_runtime.jsx)(_components.code, {
        children: "input_image"
      }), " bodies with only the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "model"
      }), " field\nrewritten. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "messages"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "gemini"
      }), " protocols use the conservative text-only\ntranslation subset and reject image parts with ", (0,jsx_runtime.jsx)(_components.code, {
        children: "400 invalid_request"
      }), "\n(", (0,jsx_runtime.jsx)(_components.code, {
        children: "unsupported content part type"
      }), ") before upstream I/O. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "GET /v1/models"
      }), "\nadvertises proxy operations (", (0,jsx_runtime.jsx)(_components.code, {
        children: "chat"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "responses"
      }), "), never client vision\nmodalities, so the OpenCode side must be configured as above."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "github-copilot",
      children: "GitHub Copilot"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.strong, {
        children: "Hermetically verified; live GitHub compatibility unverified."
      }), " Local fixtures\nverify implementation behavior, not application entitlement, direct-Bearer access,\nrequired GitHub headers, model availability, or exchange/refresh needs. See\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/operations#mock-only-copilot-verification",
        children: "mock-only verification"
      }), ". Example\nmodel names are illustrative; live verification remains separately deferred."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "github-copilot"
      }), " uses a saved device-flow login for native JSON and SSE:"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.table, {
      children: [(0,jsx_runtime.jsx)(_components.thead, {
        children: (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.th, {
            children: "Public POST"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Upstream POST"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Model capability"
          })]
        })
      }), (0,jsx_runtime.jsxs)(_components.tbody, {
        children: [(0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "/v1/chat/completions"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "{base}/chat/completions"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), " (default)"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "/v1/responses"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "{base}/responses"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            }), " (explicit opt-in)"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "/v1/messages"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "{base}/v1/messages"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "messages"
            }), " (explicit opt-in)"]
          })]
        })]
      })]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Omitting ", (0,jsx_runtime.jsx)(_components.code, {
        children: "capabilities"
      }), " or setting ", (0,jsx_runtime.jsx)(_components.code, {
        children: "[]"
      }), " enables chat. Use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "[\"responses\"]"
      }), " for\na Responses-only model, ", (0,jsx_runtime.jsx)(_components.code, {
        children: "[\"messages\"]"
      }), " for a Messages-only model, or list\nmultiple capabilities when the upstream model offers multiple endpoints. This\nworks for declared HCL/JSON models and managed models in the web provider form\nor admin API. An alias serves the operations common to all its targets. Copilot\nmodels do not use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "protocol"
      }), ", and model-ID passthrough rules remain chat-only.\nThe default base is ", (0,jsx_runtime.jsx)(_components.code, {
        children: "https://api.githubcopilot.com"
      }), "; a ", (0,jsx_runtime.jsx)(_components.code, {
        children: "base_url"
      }), " override\nretains its path prefix and uses the same credential and header policy. A\nbase ending in ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/v1"
      }), " or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/v1/"
      }), " uses that segment once for Messages."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Provisioning uses your own public OAuth client ID (no secret):"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy login github-copilot --client-id YOUR_GITHUB_OAUTH_CLIENT_ID --credential copilot-main\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The command prints the verification URI and user code, waits for\nauthorization, then writes ", (0,jsx_runtime.jsx)(_components.code, {
        children: "<secrets-dir>/copilot-<name>.json"
      }), " (", (0,jsx_runtime.jsx)(_components.code, {
        children: "0600"
      }), ")\nwithout editing HCL or signaling a server. It is headless-friendly over SSH:\ncopy the URI/code to a browser, authorize, and return. Never reuse another\napplication's client ID."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Reference the saved login from config:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-hcl",
        children: "provider \"github-copilot\" \"copilot\" {\n  credential_ref {\n    name = \"copilot-main\"\n  }\n\n  model \"gpt-5.4-nano\" {}\n}\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "credential_ref.path"
      }), " defaults to the shared secrets path. Derived Copilot\nproviders require their own local ", (0,jsx_runtime.jsx)(_components.code, {
        children: "credential_ref"
      }), ". The token activates on\nrestart/", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), "; sidecar-only changes are inert until reload, failed reloads\nkeep the old runtime, and upstream ", (0,jsx_runtime.jsx)(_components.code, {
        children: "401"
      }), "/", (0,jsx_runtime.jsx)(_components.code, {
        children: "403"
      }), " means re-run ", (0,jsx_runtime.jsx)(_components.code, {
        children: "login"
      }), " with the\nsame client ID/name and reload. All three operations use the stored bearer and\nthe configured ", (0,jsx_runtime.jsx)(_components.code, {
        children: "user_agent"
      }), " or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "forward_user_agent"
      }), " policy. Chat uses\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-GitHub-Api-Version: 2026-06-01"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "OpenAI-Intent: conversation-edits"
      }), ", and\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Initiator: user"
      }), ". Responses and Messages use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-GitHub-Api-Version: 2026-08-01"
      }), "\nand select ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Accept"
      }), " from ", (0,jsx_runtime.jsx)(_components.code, {
        children: "stream"
      }), ":"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Responses uses ", (0,jsx_runtime.jsx)(_components.code, {
          children: "OpenAI-Intent: conversation"
        }), " and sets ", (0,jsx_runtime.jsx)(_components.code, {
          children: "Copilot-Vision-Request: true"
        }), "\nfor ", (0,jsx_runtime.jsx)(_components.code, {
          children: "input_image"
        }), " parts in ", (0,jsx_runtime.jsx)(_components.code, {
          children: "input[].content"
        }), " or in tool-result output. It omits\nAnthropic version and beta headers. See the ", (0,jsx_runtime.jsx)(_components.a, {
          href: "/docs/config-examples#opt-in-to-native-responses",
          children: "Responses example"
        }), "."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Messages uses ", (0,jsx_runtime.jsx)(_components.code, {
          children: "OpenAI-Intent: messages-proxy"
        }), " and fixed ", (0,jsx_runtime.jsx)(_components.code, {
          children: "Anthropic-Version: 2023-06-01"
        }), ".\nIt sets ", (0,jsx_runtime.jsx)(_components.code, {
          children: "Copilot-Vision-Request: true"
        }), " for ", (0,jsx_runtime.jsx)(_components.code, {
          children: "image"
        }), " blocks in ", (0,jsx_runtime.jsx)(_components.code, {
          children: "messages[].content"
        }), "\nor in a ", (0,jsx_runtime.jsx)(_components.code, {
          children: "tool_result"
        }), " block's ", (0,jsx_runtime.jsx)(_components.code, {
          children: "content"
        }), ". It forwards native thinking and tool\nblocks without encrypted-reasoning stripping. See the ", (0,jsx_runtime.jsx)(_components.a, {
          href: "/docs/config-examples#opt-in-to-native-messages",
          children: "Messages example"
        }), "."]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Responses and Messages protect these operation-specific headers from both\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/configuration#fixed-upstream-headers",
        children: "fixed upstream headers"
      }), " and\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "forward_headers"
      }), ", and omit beta, initiator, Copilot identity, and interaction\nmetadata. Other allowed headers keep their normal precedence. Beta-dependent\nfeatures and access to tools, thinking, caching, and vision are unverified live."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Run ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy models -p '<provider-label>' --upstream"
      }), " with the configured\nprovider label to query ", (0,jsx_runtime.jsx)(_components.code, {
        children: "GET {base}/models"
      }), " using the saved login. The listing\nshows recognized paths from each model's ", (0,jsx_runtime.jsx)(_components.code, {
        children: "supported_endpoints"
      }), ":\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "/chat/completions"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/responses"
      }), ", and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/v1/messages"
      }), ". ", (0,jsx_runtime.jsx)(_components.code, {
        children: "unknown"
      }), " means the\nlist is missing, malformed, empty, or contains no recognized paths. The\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "configured as"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "not in config"
      }), " markers describe local model mappings.\nThe listing is advisory: it leaves configuration and serving capabilities\nunchanged and does not establish entitlement or inference success."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "When troubleshooting Copilot inference:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Local ", (0,jsx_runtime.jsx)(_components.code, {
          children: "404 model_not_found"
        }), ": check the public ", (0,jsx_runtime.jsx)(_components.code, {
          children: "<provider-label>/<model-name>"
        }), "\nin the proxy's model list (", (0,jsx_runtime.jsx)(_components.code, {
          children: "GET /v1/models"
        }), " with the caller's credentials).\nAn upstream model ID is not automatically available through the proxy."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Local ", (0,jsx_runtime.jsx)(_components.code, {
          children: "400 unsupported_operation"
        }), ": the model resolved. Check its local\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "capabilities"
        }), "; advertised ", (0,jsx_runtime.jsx)(_components.code, {
          children: "/responses"
        }), " and ", (0,jsx_runtime.jsx)(_components.code, {
          children: "/v1/messages"
        }), " paths still require\nexplicit opt-in."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Upstream error after dispatch: check the configured ", (0,jsx_runtime.jsx)(_components.code, {
          children: "upstream_name"
        }), " (or\nmodel name when omitted) against the listed upstream ID and check whether\nthe model advertises the requested endpoint. Verify the configured credential\nhas access to that model and endpoint. With access logging enabled, the\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "upstream request finished"
        }), " entry for a direct call includes any status\nreceived from Copilot."]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["With multi-tenancy enabled, the web provider form offers Connect GitHub as a\ndatabase alternative to the CLI sidecar above: enter the same explicitly\nsupplied public OAuth client ID, approve at the shown URL with the shown code,\nthen save the provider to apply. The server stores the result as an\nAES-GCM-encrypted database credential (same database encryption key required\non every instance); the browser never receives tokens. Unfinished sessions\nexpire and are reaped by a bounded per-minute cleanup, and activation applies\nto the receiving instance only. See ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/operations",
        children: "Operations"
      }), " for the\nConnect GitHub details and ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/operations#mock-only-copilot-verification",
        children: "mock-only verification"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "zenmux",
      children: "ZenMux"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "zenmux"
      }), " is an OpenAI pass-through gateway defaulting to\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "https://zenmux.ai/api/v1"
      }), ". ", (0,jsx_runtime.jsx)(_components.code, {
        children: "base_url"
      }), " is an optional transport override only.\nIt serves chat, responses, embeddings, images, and audio with the same\nmodel-rewrite and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Authorization: Bearer"
      }), " behavior as ", (0,jsx_runtime.jsx)(_components.code, {
        children: "openai"
      }), ". See\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "examples/zenmux.hcl"
      }), " for a complete config."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "openrouter",
      children: "OpenRouter"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "openrouter"
      }), " is an OpenAI pass-through gateway defaulting to\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "https://openrouter.ai/api/v1"
      }), ". ", (0,jsx_runtime.jsx)(_components.code, {
        children: "base_url"
      }), " is an optional transport override\nonly. It serves chat, responses, embeddings, images, and audio with the same\nmodel-rewrite and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Authorization: Bearer"
      }), " behavior as ", (0,jsx_runtime.jsx)(_components.code, {
        children: "openai"
      }), ", and\nadditionally sends OpenRouter attribution headers (", (0,jsx_runtime.jsx)(_components.code, {
        children: "HTTP-Referer: https://opencode.ai/"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Title: opencode"
      }), ") on upstream inference requests."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "model-capabilities",
      children: "Model Capabilities"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Capabilities describe which proxy operations a model may serve."
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Supported values:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: (0,jsx_runtime.jsx)(_components.code, {
          children: "chat"
        })
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: (0,jsx_runtime.jsx)(_components.code, {
          children: "responses"
        })
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: (0,jsx_runtime.jsx)(_components.code, {
          children: "embeddings"
        })
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: (0,jsx_runtime.jsx)(_components.code, {
          children: "images"
        })
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: (0,jsx_runtime.jsx)(_components.code, {
          children: "audio_transcriptions"
        })
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: (0,jsx_runtime.jsx)(_components.code, {
          children: "audio_speech"
        })
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["If ", (0,jsx_runtime.jsx)(_components.code, {
        children: "capabilities"
      }), " is omitted, the proxy derives defaults from the provider type and then enforces operation support at request time."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.table, {
      children: [(0,jsx_runtime.jsx)(_components.thead, {
        children: (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.th, {
            children: "Provider type"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Default capabilities when omitted"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Additional supported capabilities"
          })]
        })
      }), (0,jsx_runtime.jsxs)(_components.tbody, {
        children: [(0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "openai"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "embeddings"
            })]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "images"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "audio_transcriptions"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "audio_speech"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "openai-compatible"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "embeddings"
            })]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "images"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "audio_transcriptions"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "audio_speech"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "anthropic"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "messages"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "None"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "gemini"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "embeddings"
            })
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "opencode-zen"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "messages"
            }), ", or more (by protocol)"]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "None"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "opencode-go"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "messages"
            }), ", or more (by protocol)"]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "None"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "github-copilot"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "messages"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "zenmux"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "embeddings"
            })]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "images"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "audio_transcriptions"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "audio_speech"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "openrouter"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "chat"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "responses"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "embeddings"
            })]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "images"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "audio_transcriptions"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "audio_speech"
            })]
          })]
        })]
      })]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Set explicit capabilities when you want the public catalog to reflect a narrower contract than the provider's default behavior, or to opt into one of the additional supported capabilities for that provider type. On ", (0,jsx_runtime.jsx)(_components.code, {
        children: "opencode-zen"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "opencode-go"
      }), " the omitted default for a literal model is protocol-aware (", (0,jsx_runtime.jsx)(_components.code, {
        children: "chat"
      }), " serves ", (0,jsx_runtime.jsx)(_components.code, {
        children: "chat"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "responses"
      }), " serves ", (0,jsx_runtime.jsx)(_components.code, {
        children: "responses"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "messages"
      }), " serves ", (0,jsx_runtime.jsx)(_components.code, {
        children: "chat"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "responses"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "messages"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "gemini"
      }), " serves ", (0,jsx_runtime.jsx)(_components.code, {
        children: "chat"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "responses"
      }), "), and capabilities outside the protocol-served set fail validation. Rules must declare their capabilities explicitly. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "POST /v1/messages"
      }), " serves native Anthropic-shaped payloads on ", (0,jsx_runtime.jsx)(_components.code, {
        children: "anthropic"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "messages"
      }), "-protocol Zen/Go routes, and Copilot models that explicitly enable ", (0,jsx_runtime.jsx)(_components.code, {
        children: "messages"
      }), ". On Copilot, this capability is available only on declared models."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.h2, {
      id: "get-v1models-metadata",
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "GET /v1/models"
      }), " Metadata"]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "The model catalog includes only literal direct models and aliases available to\nthe caller. Rule labels and matched IDs that lack a literal definition do not\nappear, even after successful inference. No automatic upstream discovery runs\nto populate the catalog."
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "For direct models, the response includes metadata such as:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: (0,jsx_runtime.jsx)(_components.code, {
          children: "display_name"
        })
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: (0,jsx_runtime.jsx)(_components.code, {
          children: "provider_type"
        })
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["effective ", (0,jsx_runtime.jsx)(_components.code, {
          children: "capabilities"
        })]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "For aliases, the response includes:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["effective ", (0,jsx_runtime.jsx)(_components.code, {
          children: "capabilities"
        })]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.code, {
          children: "alias_targets"
        }), " summaries with provider, model, and resolved display name"]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Alias capabilities are the intersection of every target's capabilities. That means an alias only advertises operations that all of its targets can safely serve."
    })]
  });
}
function MDXContent(props = {}) {
  const {wrapper: MDXLayout} = {
    ...(0,lib/* useMDXComponents */.R)(),
    ...props.components
  };
  return MDXLayout ? (0,jsx_runtime.jsx)(MDXLayout, {
    ...props,
    children: (0,jsx_runtime.jsx)(_createMdxContent, {
      ...props
    })
  }) : _createMdxContent(props);
}



/***/ },

/***/ 1982
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   R: () => (/* binding */ useMDXComponents),
/* harmony export */   x: () => (/* binding */ MDXProvider)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(489);
/**
 * @import {MDXComponents} from 'mdx/types.js'
 * @import {Component, ReactElement, ReactNode} from 'react'
 */

/**
 * @callback MergeComponents
 *   Custom merge function.
 * @param {Readonly<MDXComponents>} currentComponents
 *   Current components from the context.
 * @returns {MDXComponents}
 *   Additional components.
 *
 * @typedef Props
 *   Configuration for `MDXProvider`.
 * @property {ReactNode | null | undefined} [children]
 *   Children (optional).
 * @property {Readonly<MDXComponents> | MergeComponents | null | undefined} [components]
 *   Additional components to use or a function that creates them (optional).
 * @property {boolean | null | undefined} [disableParentContext=false]
 *   Turn off outer component context (default: `false`).
 */



/** @type {Readonly<MDXComponents>} */
const emptyComponents = {}

const MDXContext = react__WEBPACK_IMPORTED_MODULE_0__.createContext(emptyComponents)

/**
 * Get current components from the MDX Context.
 *
 * @param {Readonly<MDXComponents> | MergeComponents | null | undefined} [components]
 *   Additional components to use or a function that creates them (optional).
 * @returns {MDXComponents}
 *   Current components.
 */
function useMDXComponents(components) {
  const contextComponents = react__WEBPACK_IMPORTED_MODULE_0__.useContext(MDXContext)

  // Memoize to avoid unnecessary top-level context changes
  return react__WEBPACK_IMPORTED_MODULE_0__.useMemo(
    function () {
      // Custom merge via a function prop
      if (typeof components === 'function') {
        return components(contextComponents)
      }

      return {...contextComponents, ...components}
    },
    [contextComponents, components]
  )
}

/**
 * Provider for MDX context.
 *
 * @param {Readonly<Props>} properties
 *   Properties.
 * @returns {ReactElement}
 *   Element.
 * @satisfies {Component}
 */
function MDXProvider(properties) {
  /** @type {Readonly<MDXComponents>} */
  let allComponents

  if (properties.disableParentContext) {
    allComponents =
      typeof properties.components === 'function'
        ? properties.components(emptyComponents)
        : properties.components || emptyComponents
  } else {
    allComponents = useMDXComponents(properties.components)
  }

  return react__WEBPACK_IMPORTED_MODULE_0__.createElement(
    MDXContext.Provider,
    {value: allComponents},
    properties.children
  )
}


/***/ }

}]);