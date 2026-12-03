"use strict";
(globalThis["webpackChunkwebsite"] = globalThis["webpackChunkwebsite"] || []).push([[81],{

/***/ 4852
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  assets: () => (/* binding */ assets),
  contentTitle: () => (/* binding */ contentTitle),
  "default": () => (/* binding */ MDXContent),
  frontMatter: () => (/* binding */ frontMatter),
  metadata: () => (/* reexport */ site_docs_operations_md_4de_namespaceObject),
  toc: () => (/* binding */ toc)
});

;// ./.docusaurus/docusaurus-plugin-content-docs/default/site-docs-operations-md-4de.json
const site_docs_operations_md_4de_namespaceObject = /*#__PURE__*/JSON.parse('{"id":"operations","title":"Operations","description":"This page covers the commands and operational behavior that matter most for local development and production deployment.","source":"@site/docs/operations.md","sourceDirName":".","slug":"/operations","permalink":"/docs/operations","draft":false,"unlisted":false,"tags":[],"version":"current","sidebarPosition":6,"frontMatter":{"sidebar_position":6},"sidebar":"docsSidebar","previous":{"title":"API Reference","permalink":"/docs/api-reference"},"next":{"title":"Deployment","permalink":"/docs/deployment"}}');
// EXTERNAL MODULE: ./node_modules/.pnpm/react@19.2.6/node_modules/react/jsx-runtime.js
var jsx_runtime = __webpack_require__(1325);
// EXTERNAL MODULE: ./node_modules/.pnpm/@mdx-js+react@3.1.1_@types+react@19.2.14_react@19.2.6/node_modules/@mdx-js/react/lib/index.js
var lib = __webpack_require__(1982);
;// ./docs/operations.md


const frontMatter = {
	sidebar_position: 6
};
const contentTitle = 'Operations';

const assets = {

};



const toc = [{
  "value": "Build And Run",
  "id": "build-and-run",
  "level": 2
}, {
  "value": "Helm NetworkPolicy",
  "id": "helm-networkpolicy",
  "level": 2
}, {
  "value": "Configure Wizard",
  "id": "configure-wizard",
  "level": 2
}, {
  "value": "Dashboard, Web UI, and Multi-tenancy",
  "id": "dashboard-web-ui-and-multi-tenancy",
  "level": 3
}, {
  "value": "Workspace Isolation Upgrade And Recovery",
  "id": "workspace-isolation-upgrade-and-recovery",
  "level": 3
}, {
  "value": "Tenant Provider Policy Upgrade",
  "id": "tenant-provider-policy-upgrade",
  "level": 3
}, {
  "value": "Other Configure Examples",
  "id": "other-configure-examples",
  "level": 3
}, {
  "value": "Editing Encrypted Reasoning Policies",
  "id": "editing-encrypted-reasoning-policies",
  "level": 3
}, {
  "value": "Configuring Provider TLS Profiles",
  "id": "configuring-provider-tls-profiles",
  "level": 3
}, {
  "value": "Docker",
  "id": "docker",
  "level": 2
}, {
  "value": "Local Bun ClientHello Capture",
  "id": "local-bun-clienthello-capture",
  "level": 2
}, {
  "value": "Using A Recipe With Static Configuration",
  "id": "using-a-recipe-with-static-configuration",
  "level": 3
}, {
  "value": "Provider TLS Transport Limits",
  "id": "provider-tls-transport-limits",
  "level": 3
}, {
  "value": "Tests",
  "id": "tests",
  "level": 2
}, {
  "value": "Reload Behavior",
  "id": "reload-behavior",
  "level": 2
}, {
  "value": "Updating Model-ID Passthrough",
  "id": "updating-model-id-passthrough",
  "level": 3
}, {
  "value": "Bounded Replica Convergence",
  "id": "bounded-replica-convergence",
  "level": 3
}, {
  "value": "Account Deletion And Local Revocation",
  "id": "account-deletion-and-local-revocation",
  "level": 3
}, {
  "value": "Database Key Issuance Recovery",
  "id": "database-key-issuance-recovery",
  "level": 3
}, {
  "value": "Managed Catalog Dependencies And Cleanup",
  "id": "managed-catalog-dependencies-and-cleanup",
  "level": 3
}, {
  "value": "Managed Reasoning Policy Storage And Activation",
  "id": "managed-reasoning-policy-storage-and-activation",
  "level": 3
}, {
  "value": "Editing Database Providers In The Web UI",
  "id": "editing-database-providers-in-the-web-ui",
  "level": 3
}, {
  "value": "Editing Database Aliases In The Web UI",
  "id": "editing-database-aliases-in-the-web-ui",
  "level": 3
}, {
  "value": "Database Key Spend And Quota Resets",
  "id": "database-key-spend-and-quota-resets",
  "level": 2
}, {
  "value": "Spending Contract: Owner Quotas, Not Funded Workspace Caps",
  "id": "spending-contract-owner-quotas-not-funded-workspace-caps",
  "level": 3
}, {
  "value": "Deletion And Resets",
  "id": "deletion-and-resets",
  "level": 3
}, {
  "value": "Peer Deferred Transport v1",
  "id": "peer-deferred-transport-v1",
  "level": 2
}, {
  "value": "Streaming And Deployment",
  "id": "streaming-and-deployment",
  "level": 3
}, {
  "value": "Independent Deadlines",
  "id": "independent-deadlines",
  "level": 3
}, {
  "value": "Ownership, Cancellation And Release",
  "id": "ownership-cancellation-and-release",
  "level": 3
}, {
  "value": "Resource Bounds",
  "id": "resource-bounds",
  "level": 3
}, {
  "value": "Peer Reload And Finalization",
  "id": "peer-reload-and-finalization",
  "level": 3
}, {
  "value": "Peer Diagnostics And Metrics",
  "id": "peer-diagnostics-and-metrics",
  "level": 3
}, {
  "value": "Metrics And Health",
  "id": "metrics-and-health",
  "level": 2
}, {
  "value": "Shared Provider Health",
  "id": "shared-provider-health",
  "level": 2
}, {
  "value": "Interactive Dashboard Lifecycle",
  "id": "interactive-dashboard-lifecycle",
  "level": 2
}, {
  "value": "Dashboard Layout And Keyboard Controls",
  "id": "dashboard-layout-and-keyboard-controls",
  "level": 2
}, {
  "value": "Dashboard Payload And Block Inspection",
  "id": "dashboard-payload-and-block-inspection",
  "level": 2
}, {
  "value": "Dashboard Requests And Search",
  "id": "dashboard-requests-and-search",
  "level": 2
}, {
  "value": "Dashboard Provider Diagnostics",
  "id": "dashboard-provider-diagnostics",
  "level": 2
}, {
  "value": "Dashboard Stable Inspection And Pause",
  "id": "dashboard-stable-inspection-and-pause",
  "level": 2
}, {
  "value": "Dashboard Metrics And Cost Estimates",
  "id": "dashboard-metrics-and-cost-estimates",
  "level": 2
}, {
  "value": "Dashboard Transport Security",
  "id": "dashboard-transport-security",
  "level": 2
}, {
  "value": "Security Defaults",
  "id": "security-defaults",
  "level": 2
}, {
  "value": "Logging",
  "id": "logging",
  "level": 2
}, {
  "value": "Payload logging",
  "id": "payload-logging",
  "level": 3
}, {
  "value": "Secret Handling",
  "id": "secret-handling",
  "level": 2
}, {
  "value": "Mock-only Copilot Verification",
  "id": "mock-only-copilot-verification",
  "level": 2
}, {
  "value": "Production Checklist",
  "id": "production-checklist",
  "level": 2
}];
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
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
        id: "operations",
        children: "Operations"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "This page covers the commands and operational behavior that matter most for local development and production deployment."
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "build-and-run",
      children: "Build And Run"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Common commands:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "make build\nmake run CONFIG=path/to/config.hcl\nmake validate CONFIG=path/to/config.hcl\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Direct CLI usage:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy serve\naiproxy validate\naiproxy login github-copilot --client-id YOUR_GITHUB_OAUTH_CLIENT_ID --credential copilot-main\naiproxy paths\naiproxy examples\naiproxy configure\naiproxy configure provider\naiproxy serve --config /etc/aiproxy/config.hcl\naiproxy validate --config /etc/aiproxy/config.hcl\naiproxy version\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Without ", (0,jsx_runtime.jsx)(_components.code, {
        children: "--config"
      }), ", the CLI reads ", (0,jsx_runtime.jsx)(_components.code, {
        children: "$XDG_CONFIG_HOME/aiproxy/config.hcl"
      }), ", falling back to\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "~/.config/aiproxy/config.hcl"
      }), " when ", (0,jsx_runtime.jsx)(_components.code, {
        children: "XDG_CONFIG_HOME"
      }), " is unset. Set ", (0,jsx_runtime.jsx)(_components.code, {
        children: "$AIPROXY_CONFIG"
      }), "\nto inline HCL to skip the config file (explicit ", (0,jsx_runtime.jsx)(_components.code, {
        children: "--config"
      }), " overrides it; ", (0,jsx_runtime.jsx)(_components.code, {
        children: "serve -d"
      }), "\nand ", (0,jsx_runtime.jsx)(_components.code, {
        children: "configure"
      }), "/", (0,jsx_runtime.jsx)(_components.code, {
        children: "login"
      }), " file workflows require a file)."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Foreground ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy serve"
      }), " is supported across the advertised release targets.\nLinux additionally supports ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy serve -d"
      }), " and the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy status"
      }), ",\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy stop"
      }), ", and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy restart"
      }), " daemon lifecycle commands. On non-Linux\nplatforms those daemon lifecycle commands return ", (0,jsx_runtime.jsx)(_components.code, {
        children: "daemon lifecycle is unsupported on this platform"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "When running locally with env-based secrets, load your environment before invoking the binary:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "set -a; . ./.env; set +a\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "helm-networkpolicy",
      children: "Helm NetworkPolicy"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The ", (0,jsx_runtime.jsx)(_components.code, {
        children: "helm/main"
      }), " chart enables release-scoped default-deny policies. Empty API or\nrelay ingress source lists deny ingress; add explicit caller/router peers,\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "allowSameNamespace"
      }), " (same-release pods), or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "allowOpenShiftIngress"
      }), " as appropriate.\n", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Upgrade note:"
      }), " empty source lists previously rendered an unrestricted ingress\nrule. Configure the intended sources before upgrading instead of relying on that\nbehavior."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "For a relay fronting this release's API, explicitly enable the narrow upstream\nconnection on both policy surfaces:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-yaml",
        children: "relay:\n  enabled: true\n  env:\n    UPSTREAM: http://aiproxy-api:8080\nnetworkPolicy:\n  relay:\n    allowApiUpstream: true\n    ingressFrom:\n      - podSelector:\n          matchLabels:\n            app.kubernetes.io/name: trusted-caller\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Replace ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy"
      }), " with the release name and adjust service overrides/caller labels\nas needed. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "allowApiUpstream"
      }), " defaults to ", (0,jsx_runtime.jsx)(_components.code, {
        children: "false"
      }), ", requires both components to be\nenabled, and allows only relay egress plus API ingress between same-release pods\non the configured API service port. It never opens relay ingress. External\nupstreams require explicit CIDR or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "extraEgress"
      }), " rules instead. Run\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "make helm-test"
      }), " with Helm installed to check the rendered policy contracts;\nthese checks do not exercise a live cluster's NetworkPolicy implementation."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "configure-wizard",
      children: "Configure Wizard"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy"
      }), " includes an interactive config editor for the top-level HCL blocks and\nthe provider secrets JSON file."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Interactive entrypoints:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy configure\naiproxy configure provider\naiproxy configure auth\naiproxy configure alias\naiproxy configure listener\naiproxy configure upstream\naiproxy configure logging\naiproxy configure provider-health\naiproxy configure dashboard\naiproxy configure multi-tenancy\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The root ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy configure"
      }), " command shows a block selector. The block-specific\nsubcommands can also be used directly."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Supported workflows:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["create or update ", (0,jsx_runtime.jsx)(_components.code, {
          children: "listener"
        }), ", root ", (0,jsx_runtime.jsx)(_components.code, {
          children: "upstream_header_timeout"
        }), "/", (0,jsx_runtime.jsx)(_components.code, {
          children: "encrypted_reasoning"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "auth"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "provider"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "alias"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "logging"
        }), ", and ", (0,jsx_runtime.jsx)(_components.code, {
          children: "provider_health"
        })]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["update provider secrets when using ", (0,jsx_runtime.jsx)(_components.code, {
          children: "api_key_ref"
        })]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["configure the Dashboard API (", (0,jsx_runtime.jsx)(_components.code, {
          children: "dashboard"
        }), ") and embedded browser app (", (0,jsx_runtime.jsx)(_components.code, {
          children: "web_ui"
        }), ") independently"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["configure ", (0,jsx_runtime.jsx)(_components.code, {
          children: "multi_tenancy"
        }), " and its ", (0,jsx_runtime.jsx)(_components.code, {
          children: "database"
        }), " block together"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["delete existing blocks on commands that support ", (0,jsx_runtime.jsx)(_components.code, {
          children: "--delete"
        })]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["For scripted environments, use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "--non-interactive"
      }), " on block subcommands."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "dashboard-web-ui-and-multi-tenancy",
      children: "Dashboard, Web UI, and Multi-tenancy"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["In ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Dashboard & Web UI"
      }), ", enable the Dashboard API if you want the TUI or live\nbrowser dashboard. Enable the embedded Web UI separately if you want browser\naccess. The Web UI alone supports workspace management if multi-tenancy is on;\notherwise it only serves the app shell. No database is needed for the Dashboard\nAPI or Web UI themselves. The dashboard token defaults to server-generated;\nexisting token settings are kept unless you change them or disable the Dashboard\nAPI, which removes the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "dashboard"
      }), " block."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["In ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Multi-tenancy"
      }), ", reuse the existing PostgreSQL URL or supply the name of an\nenvironment variable for the wizard to write as ", (0,jsx_runtime.jsx)(_components.code, {
        children: "database.url = env(\"...\")"
      }), ".\nThe wizard defaults public registration to off for new setups and preserves\nexisting choices. An enabled, hand-written ", (0,jsx_runtime.jsx)(_components.code, {
        children: "multi_tenancy {}"
      }), " still implicitly\nallows public registration unless the attribute is explicitly changed.\nDisabling multi-tenancy leaves the database block and stored data in place."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["For an invite-only launch, explicitly close public registration, enable the Web\nUI, then create an invitation in the intended workspace. Direct the recipient to\nthe clean ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/invite"
      }), " page on your deployment and send the one-time code separately\nover a trusted channel. The recipient pastes it into the form. Never put the code\nin a URL (path, query, or fragment). The app does not persist the entered code;\ndelivery services, clipboard history, extensions, or password managers may\nretain copies outside the app's control."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Treat old code-bearing links as exposed. Revoke affected pending invitations\nas a system administrator from ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Users → Pending invites"
      }), ", or with authorized\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "DELETE /_internal/admin/invites/{id}"
      }), ", then issue new codes and deliver them\nseparately. Opening the current page cannot undo an earlier visit: fragments\ncan persist in browser history, and path/query values may also be in access or\nproxy logs."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Acceptance creates the account and intended membership atomically. The\nrecipient then signs in with their invited email/password, or with SSO using\nthat same existing account.\nSSO never creates unknown accounts, even with public registration open; pending\ninvitations must be redeemed first. Returning users keep their memberships,\nwithout automatic System enrollment. IdP/mock verification is not evidence of\ncompatibility with a particular live identity provider."
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy configure dashboard --config ./config.hcl --non-interactive --dashboard --web-ui\naiproxy configure multi-tenancy --config ./config.hcl --non-interactive \\\n  --enabled --database-url-env AIPROXY_DB_URL --allow-public-registration=false\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "--dashboard=false"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "--web-ui=false"
      }), ", or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "--enabled=false"
      }), " to turn the\nrespective feature off. Use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "--token-env NAME"
      }), " to set a dashboard token\nreference or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "--token-env="
      }), " to remove the explicit token and use the server's\nautomatic token handling."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Enabling the Dashboard API, toggling multi-tenancy, or changing the database URL\nwhile multi-tenancy is enabled requires a restart. Web UI and public registration\nchanges can apply on ", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), ". The wizard only edits the file. For first-time\nmulti-tenancy setup, provide the database URL to the migration and serving\nprocesses, set ", (0,jsx_runtime.jsx)(_components.code, {
        children: "AIPROXY_JWT_SECRET"
      }), " for the server, and set ", (0,jsx_runtime.jsx)(_components.code, {
        children: "AIPROXY_ADMIN_EMAIL"
      }), "\nand ", (0,jsx_runtime.jsx)(_components.code, {
        children: "AIPROXY_ADMIN_PASSWORD"
      }), " before running ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy migrate up --config ./config.hcl"
      }), "\nto seed the first administrator on a fresh database."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Set ", (0,jsx_runtime.jsx)(_components.code, {
        children: "auth.mode = \"bearer_static\""
      }), " to serve inference in a multi-tenant\ndeployment. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "none"
      }), " still permits management but disables authenticated data-plane\naccess; a browser session cannot substitute for an inference bearer. When\nupgrading from a catalog shared in practice, use HCL clients for System and\nissue database keys in the same workspace as their intended models. A new\nworkspace starts empty. Repair alias targets and provider inheritance references\nthat span workspaces before upgrading: the merged catalog now rejects them at\nstartup/reload, including disabled derivatives. Public names do not change."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "workspace-isolation-upgrade-and-recovery",
      children: "Workspace Isolation Upgrade And Recovery"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.strong, {
        children: "Compatibility change:"
      }), " System inventory is not shared with tenants.\nInheritance bases and all alias targets (including shorthand) must be in the\nresource's destination workspace, even for global-administrator-authored rows.\nDisabling a derivative does not make a foreign base valid. A newly added HCL\nprovider or alias cannot shadow a managed name, regardless of the provider's\nenabled state. Names remain globally unique; there is no automatic rename,\nownership transfer, sharing mode or per-tenant copy of HCL inventory."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Before replacing a running binary:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ol, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["\n", (0,jsx_runtime.jsxs)(_components.p, {
          children: ["Back up the config and database. Use the candidate binary with the same\nconfig, database URL, secret environment and database encryption key as\n", (0,jsx_runtime.jsx)(_components.code, {
            children: "serve"
          }), ". Apply any pending migrations using the normal migration procedure."]
        }), "\n"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["\n", (0,jsx_runtime.jsx)(_components.p, {
          children: "Run the operator preflight:"
        }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
          children: (0,jsx_runtime.jsx)(_components.code, {
            className: "language-sh",
            children: "aiproxy validate --config /etc/aiproxy/config.hcl --check-db\n"
          })
        }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
          children: ["This reads and validates the merged catalog without starting a server or\nsending inference. It may resolve configured local credential references.\nCheck the ", (0,jsx_runtime.jsx)(_components.strong, {
            children: "exit status"
          }), " and ", (0,jsx_runtime.jsx)(_components.code, {
            children: "database catalog: valid"
          }), " result: the earlier\n", (0,jsx_runtime.jsx)(_components.code, {
            children: "config is valid"
          }), " line only validates the file. Plain ", (0,jsx_runtime.jsx)(_components.code, {
            children: "validate"
          }), " does not\ncheck managed rows. Preflight reports the first error; repeat after repairs."]
        }), "\n"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["\n", (0,jsx_runtime.jsxs)(_components.p, {
          children: ["Audit ", (0,jsx_runtime.jsx)(_components.code, {
            children: "db_providers.extends"
          }), " and ", (0,jsx_runtime.jsx)(_components.code, {
            children: "db_alias_targets.provider"
          }), "/", (0,jsx_runtime.jsx)(_components.code, {
            children: "model"
          }), " against\nthe referenced provider's ", (0,jsx_runtime.jsx)(_components.code, {
            children: "workspace_id"
          }), "; file-defined names belong to\nSystem (", (0,jsx_runtime.jsx)(_components.code, {
            children: "00000000-0000-0000-0000-000000000000"
          }), "). Check HCL names against\n", (0,jsx_runtime.jsx)(_components.strong, {
            children: "all"
          }), " managed provider/alias names, including disabled providers."]
        }), "\n"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["\n", (0,jsx_runtime.jsxs)(_components.p, {
          children: ["Retarget or remove invalid aliases and derivatives. To keep a tenant model,\nconfigure an independently owned provider/base in that tenant with its own\ncredential and a globally unused name; do not copy System credentials.\nChanging a derivative to concrete requires valid local model definitions,\nand policy-bearing inheritance transitions require an explicit ", (0,jsx_runtime.jsx)(_components.code, {
            children: "models"
          }), "\nreplacement. Update callers and allowlists if public names change."]
        }), "\n"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["\n", (0,jsx_runtime.jsx)(_components.p, {
          children: "Repeat preflight until it passes, then restart. Verify each workspace's\nmodel list and own direct/alias calls with its inference key."
        }), "\n"]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "If a running instance rejects a reload, its previous runtime remains active;\ndo not restart into a known-invalid saved graph. Use authorized management\nupdates with known resource names to replace bad references, or remove those\nreferrers. Legacy invalid views may return a controlled error rather than foreign\ninventory, so use the operator's trusted database audit to locate them."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Provider and alias updates/deletes, provider credential updates, named Copilot\ndevice-flow starts, and existing-key policy updates, deletes, rotations and\nrevocations now return the same resource-specific ", (0,jsx_runtime.jsx)(_components.code, {
        children: "404"
      }), " for missing targets,\nhidden targets, and valid workspace selectors that do not match. A ", (0,jsx_runtime.jsx)(_components.code, {
        children: "404"
      }), " alone\ndoes not prove absence. Before retrying, verify your account and selected\nworkspace against authorized inventory. Check every query and header selector\nand any supported body selector, even as a global administrator. Omit unused\nselectors; empty or malformed IDs return ", (0,jsx_runtime.jsx)(_components.code, {
        children: "400"
      }), ". These denials save nothing and\ndo not trigger a reload or contact the Copilot issuer. See\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/api-reference#direct-catalog-writes",
        children: "direct catalog writes"
      }), " and\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/api-reference#direct-key-writes",
        children: "direct key writes"
      }), "."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["If startup is already blocked, repair the config or perform narrowly scoped,\ntransactional database maintenance while serving is stopped. Preserve resource\nand workspace IDs, credentials and key ownership; follow the catalog\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "updated_at"
      }), " revision protocol for direct SQL edits. Prefer removing the new HCL\ncollision over silently renaming an existing managed resource. A deliberate\nrename requires updating all affected same-workspace aliases, derivatives,\nallowlists and callers. Preflight again before starting."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "The portal validates the saved workspace choice before querying inventory.\nGlobal administrators default to System even when a tenant sorts first; tenant\nusers prefer an authorized non-System workspace. Explicit System members remain\nread-only there, and an account with no memberships has no tenant write target.\nReference pickers and empty-state creation use only the selected workspace.\nChanging workspace/account discards old views and prevents pending forms,\ncredential recovery queries or mutations from reusing the new context."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Managed catalog writes serialize dependency changes in the database; see\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "#managed-catalog-dependencies-and-cleanup",
        children: "safe catalog cleanup"
      }), ". An already-admitted\nserver mutation cannot be undone by browser cancellation. Saves request immediate\nlocal activation; other replicas reconcile durable revisions independently, without\na cluster-wide acknowledgement. See ", (0,jsx_runtime.jsx)(_components.a, {
        href: "#bounded-replica-convergence",
        children: "bounded replica convergence"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "tenant-provider-policy-upgrade",
      children: "Tenant Provider Policy Upgrade"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.strong, {
        children: "Intentional compatibility change:"
      }), " non-System managed providers/probes no\nlonger have unrestricted outbound destinations, host secret references,\ncaller-token forwarding or cleartext exceptions. Even a global administrator\nediting a tenant row must follow the tenant policy. System and file-only\nworkflows are unchanged; no new database schema migration is needed for the\noperator's ", (0,jsx_runtime.jsx)(_components.code, {
        children: "allowed_upstream_origins"
      }), " attribute."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Before upgrading:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ol, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["\n", (0,jsx_runtime.jsxs)(_components.p, {
          children: ["Back up config and DB, apply pending migrations, and audit ", (0,jsx_runtime.jsx)(_components.strong, {
            children: "all"
          }), " non-System\n", (0,jsx_runtime.jsx)(_components.code, {
            children: "db_providers"
          }), " rows, including disabled rows. Check nonempty\n", (0,jsx_runtime.jsx)(_components.code, {
            children: "api_key_ref_path"
          }), "/", (0,jsx_runtime.jsx)(_components.code, {
            children: "api_key_ref_key"
          }), ", ", (0,jsx_runtime.jsx)(_components.code, {
            children: "copilot_credential_path"
          }), "/\n", (0,jsx_runtime.jsx)(_components.code, {
            children: "copilot_credential_name"
          }), ", ", (0,jsx_runtime.jsx)(_components.code, {
            children: "forward_authorization"
          }), ",\n", (0,jsx_runtime.jsx)(_components.code, {
            children: "allow_insecure_base_url"
          }), ", effective/inherited ", (0,jsx_runtime.jsx)(_components.code, {
            children: "base_url"
          }), " and health targets."]
        }), "\n"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["\n", (0,jsx_runtime.jsxs)(_components.p, {
          children: ["Approve only needed exact ", (0,jsx_runtime.jsx)(_components.strong, {
            children: "public HTTPS origins"
          }), " in\n", (0,jsx_runtime.jsx)(_components.code, {
            children: "multi_tenancy.allowed_upstream_origins"
          }), ". Include provider-type defaults and\nabsolute health origins/ports where used. Do not approve a private service,\nwildcard or metadata endpoint; there is no production private/mock bypass.\nApproval grants network permission, not resource or credential ownership."]
        }), "\n"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["\n", (0,jsx_runtime.jsxs)(_components.p, {
          children: ["Replace tenant file references with credentials owned by that tenant:\nencrypted API key writes or its own Copilot database device flow. Do not\ncopy System secrets. Clear both path and key/name members of legacy\nreferences, remove caller forwarding and cleartext flags, and retarget\nupstreams/probes to approved HTTPS destinations. Disabling a provider is\n", (0,jsx_runtime.jsx)(_components.strong, {
            children: "not"
          }), " a policy repair. Repair a derivative's effective settings on its\nown same-workspace base; removing an existing healthcheck is unsupported,\nso retarget it."]
        }), "\n"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["\n", (0,jsx_runtime.jsxs)(_components.p, {
          children: ["Run with the ", (0,jsx_runtime.jsx)(_components.strong, {
            children: "candidate binary"
          }), ", serving config/secret environment and\ndatabase encryption key:"]
        }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
          children: (0,jsx_runtime.jsx)(_components.code, {
            className: "language-sh",
            children: "aiproxy validate --config /etc/aiproxy/config.hcl --check-db\n"
          })
        }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
          children: ["Check the exit status and ", (0,jsx_runtime.jsx)(_components.code, {
            children: "database catalog: valid"
          }), ", not only the earlier\n", (0,jsx_runtime.jsx)(_components.code, {
            children: "config is valid"
          }), " line. Plain ", (0,jsx_runtime.jsx)(_components.code, {
            children: "validate"
          }), " checks only the file. DB preflight\nmaterializes and checks all destination policies before DB credential\ndecryption or file resolution; forbidden tenant configurations never read\nhost credentials. Trusted HCL references may still resolve while loading\nthe file, and a valid System DB reference may resolve after preflight.\nThis is read-only catalog validation, not DNS/network or live-provider\nverification. Repeat after each reported repair."]
        }), "\n"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["\n", (0,jsx_runtime.jsx)(_components.p, {
          children: "Restart only once preflight passes; verify each tenant's own JSON/SSE\ninference and configured probes. DNS answers are checked on every new\nconnection, with verified TLS and no environment proxy, so approved names\nthat resolve privately or have invalid certificates remain unusable."
        }), "\n"]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Authorized updates can repair known old rows while an instance still serves.\nFor a sidecar-to-Copilot-DB switch, first clear the legacy reference and repair\ndestinations (temporarily disabling the provider if it has no DB credential).\nThen start an own device flow and consume it in provider PUT. Provider-bound\ndevice start/poll also reject forbidden effective tenant configurations before\nissuer I/O; standalone authorization retains its fixed trusted issuer workflow\nand does not itself activate any upstream. If startup is blocked, use\nthe narrowly scoped transactional maintenance and revision precautions above.\nNever automatically transfer a tenant provider into System or convert a host\nsecret into a tenant secret."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Approvals reload with the file. Removing an approval while a stored provider or\nprobe still requires it rejects the candidate; the previous runtime, including\nits previous approvals and already-admitted work, remains active. Retarget/remove\ndependent rows and repeat preflight, then reload; do not treat a failed reload\nas approval revocation. Activation is still local to the receiving instance,\nnot cluster acknowledgement; DB changes reconcile as described under\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "#bounded-replica-convergence",
        children: "bounded replica convergence"
      }), ". File policy changes still\nrequire deployment to every replica."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "other-configure-examples",
      children: "Other Configure Examples"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Provider example:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy configure provider \\\n  --config /etc/aiproxy/config.hcl \\\n  --non-interactive \\\n  --name backup \\\n  --type openai-compatible \\\n  --display-name \"Backup provider\" \\\n  --base-url https://llm.internal/v1 \\\n  --upstream-header-timeout 180s \\\n  --secrets-path /etc/aiproxy/keys.json \\\n  --secrets-key localai \\\n  --api-key \"$LOCALAI_API_KEY\" \\\n  --model qwen3-32b=qwen/qwen3-32b \\\n  --model-capabilities qwen3-32b=chat,responses\n\naiproxy configure provider \\\n  --config /etc/aiproxy/config.hcl \\\n  --non-interactive \\\n  --name backup-2 \\\n  --type openai-compatible \\\n  --extends backup \\\n  --display-name \"Backup provider 2\" \\\n  --secrets-key backup-2 \\\n  --api-key \"$BACKUP_2_API_KEY\"\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["OpenCode providers use explicit types with per-model protocols (", (0,jsx_runtime.jsx)(_components.code, {
        children: "chat"
      }), ",\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "responses"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "messages"
      }), ", or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "gemini"
      }), "; ", (0,jsx_runtime.jsx)(_components.code, {
        children: "gemini"
      }), " is Zen-only). Base URLs are\nomitted to use the service defaults; ", (0,jsx_runtime.jsx)(_components.code, {
        children: "--base-url"
      }), " remains available as a\ntransport-only override."]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy configure provider \\\n  --config /etc/aiproxy/config.hcl \\\n  --non-interactive \\\n  --name zen \\\n  --type opencode-zen \\\n  --api-key-env OPENCODE_ZEN_API_KEY \\\n  --model glm-5.3 \\\n  --model-protocol glm-5.3=chat\n\naiproxy configure provider \\\n  --config /etc/aiproxy/config.hcl \\\n  --non-interactive \\\n  --name go \\\n  --type opencode-go \\\n  --api-key-env OPENCODE_GO_API_KEY \\\n  --model minimax-m3 \\\n  --model-protocol minimax-m3=messages\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["GitHub Copilot is ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "hermetically verified; live GitHub compatibility unverified"
      }), ".\nSee ", (0,jsx_runtime.jsx)(_components.a, {
        href: "#mock-only-copilot-verification",
        children: "mock-only verification"
      }), " for local checks\nrequiring no real client ID/account. Production ", (0,jsx_runtime.jsx)(_components.code, {
        children: "login"
      }), " below contacts GitHub;\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "configure provider"
      }), " only references its saved credential (no API-key flags,\nOAuth networking or token display in configure). The model name is illustrative:"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy login github-copilot --client-id YOUR_GITHUB_OAUTH_CLIENT_ID --credential copilot-main\n\naiproxy configure provider \\\n  --config /etc/aiproxy/config.hcl \\\n  --non-interactive \\\n  --name copilot \\\n  --type github-copilot \\\n  --credential copilot-main \\\n  --model gpt-5.4-nano \\\n  --model messages-model=YOUR_MESSAGES_MODEL_ID \\\n  --model-capabilities messages-model=messages\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The first model defaults to chat. Replace ", (0,jsx_runtime.jsx)(_components.code, {
        children: "YOUR_MESSAGES_MODEL_ID"
      }), " with the exact\nID of a model that advertises ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/v1/messages"
      }), " in ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy models -p copilot --upstream"
      }), ",\nor omit the last two flags for a chat-only setup. Opt into native Responses the\nsame way with the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "responses"
      }), " capability for a model advertising ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/responses"
      }), "."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "login"
      }), " prints the verification URI and user code, then writes\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "<secrets-dir>/copilot-<name>.json"
      }), " (", (0,jsx_runtime.jsx)(_components.code, {
        children: "0600"
      }), "). It never edits HCL or signals a\nserver: restart or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), " to activate, and re-run the same ", (0,jsx_runtime.jsx)(_components.code, {
        children: "login"
      }), " + reload\non upstream ", (0,jsx_runtime.jsx)(_components.code, {
        children: "401"
      }), "/", (0,jsx_runtime.jsx)(_components.code, {
        children: "403"
      }), ", revocation, or expiry. Use your own public OAuth\nclient ID; never reuse another application's client ID."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "The web provider form offers the same authorization as Connect GitHub: enter\nthe public OAuth client ID, approve at the shown URL with the shown code, then\nsave the provider to apply. The browser never receives tokens; the server\nstores the credential encrypted in the database. CLI sidecar and Connect GitHub\nare alternatives; Copilot Rotate in the web UI opens reauthorization."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Connect GitHub details: the server performs the device challenge over the\nfixed GitHub issuer, fixed ", (0,jsx_runtime.jsx)(_components.code, {
        children: "read:user"
      }), " scope, and the fixed verification page,\nthen stores the result as an AES-GCM-encrypted database credential (never a\nsidecar, never a raw-token API input). The same database encryption key must\nbe configured on every instance or the saved credential fails to decrypt.\nUnfinished device sessions expire (pending is bounded by the issuer expiry and\n15 minutes, ready lasts 10 minutes) and are reaped by a bounded per-minute\ncleanup (100 rows per batch); provider saves set\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Aiproxy-Catalog-Saved: true"
      }), " once the database commit is durable, including\nsaved-but-activation-failed outcomes where the old runtime stays active.\nActivation applies to the receiving instance only; there is no cluster\nbroadcast; durable DB revision polling activates other replicas (or their next mutation picks\nthe catalog up). Hermetically verified; live GitHub compatibility unverified\n(see below)."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Inference preserves upstream JSON ", (0,jsx_runtime.jsx)(_components.code, {
        children: "401"
      }), "/", (0,jsx_runtime.jsx)(_components.code, {
        children: "403"
      }), " errors without implicit re-login;\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "models --upstream"
      }), " adds a re-login hint. A new listing invocation reads the new\nsidecar immediately after login, while the running server still requires reload."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Root upstream timeout example:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy configure upstream \\\n  --config /etc/aiproxy/config.hcl \\\n  --non-interactive \\\n  --upstream-header-timeout 120s\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Alias example:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy configure alias \\\n  --config /etc/aiproxy/config.hcl \\\n  --non-interactive \\\n  --name chat_default \\\n  --algorithm round_robin \\\n  --target primary/gpt-4o-mini \\\n  --target backup/qwen3-32b\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Auth example:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy configure auth \\\n  --config /etc/aiproxy/config.hcl \\\n  --non-interactive \\\n  --name main \\\n  --mode bearer_static \\\n  --rate-limit-rpm 120 \\\n  --rate-limit-burst 120 \\\n  --client internal-app \\\n  --client-token-env internal-app=AIPROXY_CLIENT_TOKEN \\\n  --client-tenant internal-app=internal \\\n  --client-allowed-models internal-app=alias/chat_default,openai/gpt-4o-mini\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Delete examples:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy configure provider --config /etc/aiproxy/config.hcl --delete --name backup\naiproxy configure alias --config /etc/aiproxy/config.hcl --delete --name chat_default\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "editing-encrypted-reasoning-policies",
      children: "Editing Encrypted Reasoning Policies"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The existing ", (0,jsx_runtime.jsx)(_components.code, {
        children: "configure upstream"
      }), " command edits root policy; ", (0,jsx_runtime.jsx)(_components.code, {
        children: "configure provider"
      }), "\nedits provider policy and selected models; ", (0,jsx_runtime.jsx)(_components.code, {
        children: "configure alias"
      }), " edits alias policy.\nInteractive choices distinguish ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "preserve, inherit/remove, reset, override"
      }), ".\nThere is no separate root/model command. For all three commands:"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.table, {
      children: [(0,jsx_runtime.jsx)(_components.thead, {
        children: (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.th, {
            children: "Flag"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Edit"
          })]
        })
      }), (0,jsx_runtime.jsxs)(_components.tbody, {
        children: [(0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "--encrypted-reasoning-passthrough[=true|false]"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Set the member; use ", (0,jsx_runtime.jsx)(_components.code, {
              children: "=false"
            }), " to pre-strip."]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "--encrypted-reasoning-on-caller-mismatch fail|strip_and_retry"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Set the member; ", (0,jsx_runtime.jsx)(_components.code, {
              children: "--encrypted-reasoning-on-caller-mismatch="
            }), " writes explicit ", (0,jsx_runtime.jsx)(_components.code, {
              children: "\"\""
            }), " (fail)."]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "--encrypted-reasoning-match-message TEXT"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Repeat to replace the list; a single ", (0,jsx_runtime.jsx)(_components.code, {
              children: "--encrypted-reasoning-match-message="
            }), " writes ", (0,jsx_runtime.jsx)(_components.code, {
              children: "[]"
            }), " (built-ins)."]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "--no-encrypted-reasoning"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Remove the local block and inherit."
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "--reset-encrypted-reasoning"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Write a present empty block (safe reset), not inheritance."
          })]
        })]
      })]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Provider model controls use existing model names (including slash-separated names):"
    }), "\n", (0,jsx_runtime.jsxs)(_components.table, {
      children: [(0,jsx_runtime.jsx)(_components.thead, {
        children: (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.th, {
            children: "Flag"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Value"
          })]
        })
      }), (0,jsx_runtime.jsxs)(_components.tbody, {
        children: [(0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "--model-reasoning-passthrough"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "name=true"
            }), " or ", (0,jsx_runtime.jsx)(_components.code, {
              children: "name=false"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "--model-reasoning-on-caller-mismatch"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "name=fail"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "name=strip_and_retry"
            }), ", or ", (0,jsx_runtime.jsx)(_components.code, {
              children: "name="
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "--model-reasoning-match-message"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "name=TEXT"
            }), "; repeat per model to replace its list; a single ", (0,jsx_runtime.jsx)(_components.code, {
              children: "name="
            }), " selects ", (0,jsx_runtime.jsx)(_components.code, {
              children: "[]"
            }), "/built-ins"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "--no-model-reasoning"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Model name; remove the local policy"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "--reset-model-reasoning"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Model name; declare local empty reset"
          })]
        })]
      })]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Repeat model flags for different models and quote values containing spaces.\nDuplicate scalar/control edits for one model reject. Remove/reset/member edits\nconflict within the same scope/model; an empty pattern entry cannot be combined\nwith other entries. Pattern normalization and 16-entry/4–256-byte bounds are\nchecked before publication. The two scope-level boolean remove/reset flags set\nto ", (0,jsx_runtime.jsx)(_components.code, {
        children: "=false"
      }), " are no-ops; model controls take names, not booleans."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["With the ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/configuration#scoped-encrypted-reasoning",
        children: "complete scoped example"
      }), "\nsaved as ", (0,jsx_runtime.jsx)(_components.code, {
        children: "config.hcl"
      }), " and its environment variables set:"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy configure upstream --config config.hcl --non-interactive \\\n  --encrypted-reasoning-on-caller-mismatch strip_and_retry\naiproxy configure provider --config config.hcl --non-interactive --name secondary \\\n  --model-reasoning-passthrough chat=false \\\n  --model-reasoning-match-message 'chat=caller binding mismatch'\naiproxy configure provider --config config.hcl --non-interactive --name secondary \\\n  --reset-model-reasoning chat\naiproxy configure alias --config config.hcl --non-interactive --name safe_pool \\\n  --no-encrypted-reasoning\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Omitted edit flags preserve local intent exactly. Member edits preserve untouched\nmembers of an existing local block, unlike an admin API whole-object replacement.\nNew blocks use built-ins for omitted members, never copy effective lower-layer\nvalues. Policy-only root edits need no timeout flag."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Editing stays ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "HCL-only"
      }), ", preserves untouched ", (0,jsx_runtime.jsx)(_components.code, {
        children: "env()"
      }), " spelling and supported\ncomments, and validates before publishing; invalid edits do not change config or\nstaged secrets. HCL/JSON conversion instead resolves ", (0,jsx_runtime.jsx)(_components.code, {
        children: "env()"
      }), " at conversion time,\nwhile retaining absent/reset/false distinctions. Changes activate only after\nrestart or successful ", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Model controls alone never create definitions. On a derivative, they create\nonly sparse existing-name reasoning overlays using a valid, loadable base\ninventory; they cannot repair a partial/invalid base, redefine models or relax\ncredential/chain/deferred restrictions. Removing the last reasoning block removes\na reasoning-only child model overlay, but retains sibling deferred or fixed-header\ndeclarations.\nInherited model policies still outrank child provider policies."
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "configuring-provider-tls-profiles",
      children: "Configuring Provider TLS Profiles"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The wizard and scripted provider edits support the\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/configuration#upstream-tls-clienthello",
        children: "provider-only ClientHello settings"
      }), ".\nWith an existing ", (0,jsx_runtime.jsx)(_components.code, {
        children: "config/config.hcl"
      }), " and the measured recipe copied as described\nin the ", (0,jsx_runtime.jsx)(_components.a, {
        href: "#using-a-recipe-with-static-configuration",
        children: "local capture workflow"
      }), ":"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "aiproxy configure provider \\\n  --config config/config.hcl \\\n  --non-interactive \\\n  --name measured-bun \\\n  --type openai-compatible \\\n  --base-url https://api.example.test/v1 \\\n  --api-key-env UPSTREAM_API_KEY \\\n  --tls-client-hello custom \\\n  --tls-client-hello-spec-file tls/bun-1.4.4-fetch.json \\\n  --model example-model\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Omitting TLS flags preserves existing selections, custom references and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "env()"
      }), "\nspelling. Explicit ", (0,jsx_runtime.jsx)(_components.code, {
        children: "--tls-client-hello native"
      }), " resets a concrete provider; choosing\na non-custom profile removes an old custom reference when the file flag is omitted.\nExplicit empty flags or a file flag with a non-custom selector are rejected.\nDerived providers inherit both fields and cannot declare either flag. A scripted\nconcrete-to-derived transition clears old local TLS settings when both are omitted.\nThe interactive ", (0,jsx_runtime.jsx)(_components.code, {
        children: "default"
      }), " choice removes the declaration; ", (0,jsx_runtime.jsx)(_components.code, {
        children: "default"
      }), " is not a config\nselector. Editing/validation performs no provider networking and does not activate\nthe running server until restart or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), ". Conversion resolves custom paths to\nabsolute host-local references; it does not copy profile files."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "docker",
      children: "Docker"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "make docker-build\nmake docker-run CONFIG=path/to/config.hcl\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "The image mounts the config file and runs the same CLI entrypoint."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["In containerized deployments, mount the config file read-only and inject secrets through environment variables or the key file used by ", (0,jsx_runtime.jsx)(_components.code, {
        children: "api_key_ref"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "local-bun-clienthello-capture",
      children: "Local Bun ClientHello Capture"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The optional standalone developer tool requires the repository Go toolchain and\nan ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "already installed"
      }), " Bun. It does not install tools or become a dependency of\nthe serving binary. Initially only Bun ", (0,jsx_runtime.jsx)(_components.code, {
        children: "fetch"
      }), ", fresh first-flight TLS and default\nexperimental HTTP/2/HTTP/3 flags off are supported; there is no automatic Bun profile.\nRun from the repository root:"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "mkdir -p tls\ngo run ./scripts/tls-clienthello capture --bun bun --api fetch --samples 3 --out tls/bun-fetch.json --metadata tls/bun-fetch.metadata.json\ngo run ./scripts/tls-clienthello compare --bun bun --api fetch --samples 3 --spec tls/bun-fetch.json\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Output directories must exist and recipe/metadata paths must be different.\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "--samples"
      }), " accepts 2–16 (default 3). Capture publishes only after the recipe passes\nvalidation and all structural comparisons match. Existing regular outputs require\nexplicit ", (0,jsx_runtime.jsx)(_components.code, {
        children: "--force"
      }), "; symlink/special-file destinations are rejected even with it.\nOutputs use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "0600"
      }), ". The two publications are not one filesystem-wide transaction;\nsee ", (0,jsx_runtime.jsx)(_components.a, {
        href: "https://github.com/egose/aiproxy/blob/main/scripts/tls-clienthello/README.md",
        children: "tool usage and limits"
      }), "\nfor failure/partial-publication semantics. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "compare"
      }), " prints a separate JSON report\nand exits nonzero on mismatch. It does not rewrite the supplied spec."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "--bun bun"
      }), " resolves a recognized asdf shim safely to the direct installed binary\nwithout inheriting provider secrets; other wrappers fail with guidance. Selecting\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "--bun \"$(asdf which bun)\""
      }), " explicitly is also supported. The executable is trusted\noperator input, not sandboxed hostile code. Each fresh child uses a minimal explicit\nenvironment, isolated HOME/cwd, empty Bun config, no dotenv or auto-install, disabled\nproxies and a literal loopback URL with synthetic ", (0,jsx_runtime.jsx)(_components.code, {
        children: "localhost"
      }), " SNI. The parent\nenvironment is unchanged. The listener stops after ClientHello: no provider\ncredentials, external application traffic, HTTP body, certificate-verification\nbypass or privileged packet capture is needed. Capture/compare is ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "not a complete\nTLS handshake"
      }), ". Accept/read is bounded to three seconds, child execution to five;\nsockets close and canceled children are reaped. Record/handshake and child-output\nbounds are documented with the tool."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The exporter emits the accepted native-shaped JSON, not ", (0,jsx_runtime.jsx)(_components.code, {
        children: "json.Marshal(ClientHelloSpec)"
      }), ".\nMetadata separately records runtime version/revision/platform/API, conditions,\ndependency/schema/policy pins, digests and comparison results, without machine paths,\ncredentials or session secrets. Comparison checks actual byte structure, ordering,\nrecord framing/lengths, SNI, ALPN, GREASE and share groups/lengths, normalizing ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "only"
      }), "\nrandom, session-ID bytes and real key-exchange bytes. JA3/JA4 alone is insufficient.\nUnsupported/resumption-dependent data and padding policies that cannot be inferred\nare rejected rather than approximated."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The committed\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "https://github.com/egose/aiproxy/blob/main/examples/tls/bun-1.4.4-fetch.json",
        children: "Bun 1.4.4 fetch recipe"
      }), "\nand ", (0,jsx_runtime.jsx)(_components.a, {
        href: "https://github.com/egose/aiproxy/blob/main/examples/tls/bun-1.4.4-fetch.metadata.json",
        children: "metadata"
      }), "\nare ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "measured"
      }), ", not an illustrative Chrome preset: Linux x64, three fresh Bun and\nthree uTLS samples, matching 1500-byte initial records, HTTP/1.1-only ALPN and\nMLKEM/X25519 shares, with no GREASE, ALPS, padding or residual structural differences.\nSeparate local synthetic-trust tests verified materialized TLS 1.2/1.3 handshakes.\nThis does not verify other Bun versions/APIs/options, SNI lengths, resumed TLS, the\nfull HTTP/TCP stack, live providers or WAF/bot acceptance, and is not new TLS-specific\nbinary integration evidence. Use version/API-specific output names for new captures."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "using-a-recipe-with-static-configuration",
      children: "Using A Recipe With Static Configuration"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Copy a recipe into the ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "config directory"
      }), ", not merely the shell's working\ndirectory. For example, from the repository root with an existing\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "config/config.hcl"
      }), ", create a new recipe destination:"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "mkdir -p config/tls\ncp -- examples/tls/bun-1.4.4-fetch.json config/tls/bun-1.4.4-fetch.json\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Then add this provider to ", (0,jsx_runtime.jsx)(_components.code, {
        children: "config/config.hcl"
      }), " (replace the illustrative endpoint,\nmodel and secret source for real use):"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-hcl",
        children: "provider \"openai-compatible\" \"measured-bun\" {\n  base_url                  = \"https://api.example.test/v1\"\n  api_key                   = env(\"UPSTREAM_API_KEY\")\n  tls_client_hello           = \"custom\"\n  tls_client_hello_spec_file = \"tls/bun-1.4.4-fetch.json\"\n\n  model \"example-model\" {}\n}\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The relative reference now resolves to ", (0,jsx_runtime.jsx)(_components.code, {
        children: "config/tls/bun-1.4.4-fetch.json"
      }), ".\nDo not use a repository-relative ", (0,jsx_runtime.jsx)(_components.code, {
        children: "examples/tls/..."
      }), " reference in an unrelated\nconfig directory. Only the recipe is loaded; metadata is documentation.\nFor a complete checkout example, with synthetic credentials and no provider calls:"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "UPSTREAM_API_KEY=test-placeholder-key BACKUP_UPSTREAM_API_KEY=test-placeholder-key aiproxy validate --config examples/tls-client-hello.hcl\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Mount custom recipes read-only alongside the config in containers, and ensure\nreferences resolve in that container's filesystem. Inline ", (0,jsx_runtime.jsx)(_components.code, {
        children: "AIPROXY_CONFIG"
      }), " requires\nabsolute references. Conversion output contains resolved absolute host-local paths;\ncopy/mount recipes and adjust references when relocating to a different host.\nReplacing recipe files requires a successful reload to affect new work."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "provider-tls-transport-limits",
      children: "Provider TLS Transport Limits"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Native keeps Go's standard transport. For non-native HTTPS profiles, direct TLS and\nHTTP/1.1 CONNECT through HTTP or HTTPS environment proxies support HTTP/1.1/HTTP/2\naccording to ALPN. HTTPS proxy TLS is separately verified standard Go TLS with h1\nCONNECT, not the provider profile; ", (0,jsx_runtime.jsx)(_components.code, {
        children: "NO_PROXY"
      }), " remains effective. Non-native SOCKS5/\nSOCKS5h, HTTP/2 CONNECT and QUIC/HTTP/3 are explicitly unsupported, with no native\nor protocol fallback. Actual HTTP upstream requests still use standard HTTP."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["TCP dial/keepalive is 30 seconds, TLS handshake 10 seconds and CONNECT one minute,\nsubject to earlier cancellation/deadlines. CONNECT response headers are bounded to\n10 MiB, with at most eight cached TLS route entries including direct. Provider\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "upstream_header_timeout"
      }), " remains header-only, with no added whole-inference or\nstream-read timeout. Health and discovery retain their separate operation deadlines\nand discovery pagination/aggregate limits. OAuth/device/dashboard clients and\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "User-Agent"
      }), " behavior are unaffected. Fix unsupported proxy or upstream negotiation\ninstead of disabling verification or cycling profiles."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "tests",
      children: "Tests"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "make vet\nmake test\nmake test-race\nmake docs-contract\nmake cover\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "The standard local sanity check is:"
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "make vet test\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "There is no separate typecheck target. A successful Go build is the typecheck."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Documentation-only pull requests run ", (0,jsx_runtime.jsx)(_components.code, {
        children: "make docs-contract"
      }), " through the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Docs Contract"
      }), " workflow. Website pull requests also run ", (0,jsx_runtime.jsx)(_components.code, {
        children: "pnpm typecheck"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "pnpm build"
      }), " from the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "website"
      }), " directory."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "reload-behavior",
      children: "Reload Behavior"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy"
      }), " supports live config reload on ", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), " for runtime state such as:"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "auth configuration"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "provider and model inventory"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "static model-ID passthrough rules and their static client grants"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "root and provider upstream header timeouts"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "provider TLS ClientHello selections and custom recipe contents"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "alias routing state"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "root/provider/model/alias encrypted-reasoning policies"
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["root/provider/model/alias ", (0,jsx_runtime.jsx)(_components.a, {
          href: "/docs/configuration#fixed-upstream-headers",
          children: "fixed upstream headers"
        })]
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "access-log enablement"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "payload-log configuration"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "metrics configuration"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "provider-health configuration"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "metrics-backed inventory state"
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["static peer deferred transport / receiver policy, subject to live reservation\nchecks and ", (0,jsx_runtime.jsx)(_components.a, {
          href: "#peer-reload-and-finalization",
          children: "drain rules"
        })]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "If rate-limit settings are unchanged, reload preserves existing limiter buckets.\nChanging rate-limit settings creates a fresh limiter and resets bucket state."
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "TLS recipes and transport generations are prepared before activation. Successful\nreloads select new profile identities (including custom content changes at the same\npath) for new work and retire old idle connections. Already-admitted requests,\ntheir later alias attempts and streams finish against their admitted runtime;\nretired connections close as their bodies finish. Changed profile identities restart\nprobe-owned clients, while discovery owns and retires a client per listing operation.\nA failed candidate leaves old clients, probes and cached recipe bytes intact,\neven if the source file was replaced. No custom-file reads occur on requests."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Alias cooldown deadlines survive reload only for fingerprint-unchanged targets\n(resolved ", (0,jsx_runtime.jsx)(_components.code, {
        children: "base_url"
      }), ", credential, upstream model, protocol); removed or changed\ntargets are dropped, and failed reloads leave state untouched."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Reasoning policies resolve from the admitted runtime snapshot. New admissions use\nthe new policy after activation; admitted direct/alias requests, their recovery/\nfailover attempts and established streams retain the old snapshot. A failed\ncandidate leaves the old runtime intact. Stripping is lossy, not decryption;\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/providers-and-routing#scoped-encrypted-reasoning",
        children: "recovery gates and attempt limits"
      }), "\nremain in force across reload."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["When multi-tenancy is enabled, database-backed providers, aliases, and\ninbound keys merge into the serving catalog on the same reload path (and\nautomatically after admin API mutations). An invalid old or externally corrupted\nrow — for example a\nprovider whose encrypted credential no longer decrypts under the current\nencryption key, or an alias pointing at a removed target — fails the reload\nwith the old catalog retained, independently refreshing keys, and blocks server startup the same way an\ninvalid config file does. Use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy validate --check-db"
      }), " to identify the\noffending row without running the server, then repair its credential or references.\nRetarget/delete referencers before disabling/deleting a referenced provider;\nthe next valid mutation or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), " picks the catalog back up."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Database inbound keys with ", (0,jsx_runtime.jsx)(_components.code, {
        children: "expires_at"
      }), " stop authenticating at that timestamp,\nusing the server clock, even if no reload occurs. Model listing, billing usage,\nand new inference requests (including SSE) return the standard JSON ", (0,jsx_runtime.jsx)(_components.code, {
        children: "401"
      }), "\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "auth_failed"
      }), " error (", (0,jsx_runtime.jsx)(_components.code, {
        children: "invalid client token"
      }), ") at or after expiry, before upstream\nI/O. Requests and streams already authenticated may finish. Static HCL clients\nand database keys without expiry do not expire. Changing a key's expiry,\nrotating it, or disabling/deleting it uses independent key reconciliation below;\nthe stored deadline in an active runtime requires no database access per request."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "These changes still require a restart:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "listener address changes"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "listener timeout changes"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "logging level changes"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "enabling the dashboard after startup"
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Provider and alias administrative POST/PUT requests commit their complete aggregate\nbefore requesting runtime activation, then read the response view. Provider model\nwrite failures roll back metadata too. A concurrent aggregate edit returns ", (0,jsx_runtime.jsx)(_components.code, {
        children: "409"
      }), ";\nread current state and retry. A dependency conflict returns ", (0,jsx_runtime.jsx)(_components.code, {
        children: "400"
      }), " without saving\nor requesting activation. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "500 could not save catalog edit"
      }), " means no\nactivation was requested. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "500 saved but activation failed"
      }), " means the complete\nedit is in the database while the old runtime remains active: inspect server logs,\nresolve the failure and reload. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "500 saved but response view unavailable"
      }), " means the\nedit was saved and activation succeeded, but the response view failed; read current\nstate before retrying, especially before repeating a create. These outcomes do not\npromise a distributed transaction between the database and running proxies."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "updating-model-id-passthrough",
      children: "Updating Model-ID Passthrough"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Edit the ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/configuration#model-id-passthrough",
        children: "rule and grant declarations"
      }), "\nin static configuration. There are no CLI flags or managed API/web controls to\nauthor them. Unrelated in-place ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy configure"
      }), " edits to HCL preserve rule\nblocks (including OpenCode ", (0,jsx_runtime.jsx)(_components.code, {
        children: "protocol"
      }), ") and grant expressions; edits that\ncannot preserve them safely are rejected without rewriting the config.\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy convert"
      }), " preserves declarations between HCL and JSON and resolves\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "env()"
      }), " as usual."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy validate"
      }), " with the candidate config before sending ", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), ".\nUpdate rule regexes, protocols, capabilities and grants in the same candidate.\nThey activate together for new admissions on that replica. An invalid regex,\nprotocol, path-based ", (0,jsx_runtime.jsx)(_components.code, {
        children: "base_url"
      }), " or grant rejects the whole candidate and keeps\nthe last active rules and grants. Already-admitted requests, including streams,\nkeep their original protocol and runtime. Deploy and reload the file on each\nreplica."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Grant narrow families. A broad regex can admit newly launched or more expensive\nIDs as soon as the upstream offers them, without a proxy reload or catalog\nupdate. Rule usage is grouped and unpriced locally, not free or cost-capped.\nUse trusted, appropriately scoped upstream credentials and upstream-side model\nand spend controls; restricting the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "model"
      }), " field or path ID cannot guarantee\nwhat the upstream runs or charges. Copilot rules use the configured sidecar\ncredential and never refresh it; follow the existing login and reload procedure\non revocation. ", (0,jsx_runtime.jsx)(_components.a, {
        href: "#mock-only-copilot-verification",
        children: "Local Copilot fixtures"
      }), " do not\nestablish live GitHub access or model availability."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "bounded-replica-convergence",
      children: "Bounded Replica Convergence"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Replicas sharing PostgreSQL reconcile durable catalog and key revisions every two\nseconds, without relying on notifications. Database triggers advance revisions in\nthe mutation transaction for providers, models, aliases, targets, inbound keys,\nkey grants and owner quota policies, including account/key and workspace deletion\ncascades. Reads certify a snapshot only when before/after revisions match;\npublication rechecks the catalog revision. Continuous edits can postpone application.\nStartup requires a valid current catalog; it does not start from a persisted cache."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.strong, {
        children: "30 seconds is the maximum stale-serving admission window, not a polling interval."
      }), "\nFreshness starts at the beginning of the confirmed read, never at poll completion.\nFailed reads, mixed snapshots and failed candidate activation do not renew catalog\nfreshness. Keys refresh independently: an invalid provider edit cannot prevent\nrevocation. Key policy changes invalidate the local owner quota cache. This is not\natomic cross-replica spending reservation or a funded workspace cap."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["After freshness expires, new DB-key auth/listing/billing and applicable peer\ncontrols/replay return ", (0,jsx_runtime.jsx)(_components.code, {
        children: "503 serving_stale"
      }), "; managed direct/alias inference also\nfails before upstream I/O, including requests authenticated with static keys.\nTrusted HCL inference using HCL clients remains available; their model list omits\nstale managed models. Already-admitted requests, alias attempts, streams and draining\njobs retain their resources and may finish. Peer jobs are still process-local and\nhave no replica failover. Fresh confirmed state restores admission automatically."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "/healthz"
      }), " remains liveness. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/readyz"
      }), " returns ", (0,jsx_runtime.jsx)(_components.code, {
        children: "503"
      }), " when either database freshness\ndeadline expires, even if HCL traffic remains available. Authenticated system\nadministrators can read ", (0,jsx_runtime.jsx)(_components.code, {
        children: "GET /_internal/admin/serving-status"
      }), " for applied revisions,\nconfirmation timestamps and current freshness. These are ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "local observations"
      }), ";\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "cluster_acknowledged"
      }), " is always false. Catalog mutation responses expose\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Aiproxy-Local-Active"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Aiproxy-Cluster-Acknowledged"
      }), " and applied catalog/key\nrevision headers separately from durable-save headers. A failed catalog activation\ncan still have successfully applied key revocation. No response proves every\nreplica has acknowledged an edit."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Management/session operations still use their existing live database reads and\nauthorization checks; serving freshness is not a management or browser-session\ncache. Database failures deny authorization or fail the operation under the existing\nroute error contract, not a universal new outage status. The status endpoint itself\nrequires successful live administrator authorization. File changes, credentials in\nsidecars and operator origin approvals still require consistent deployment/reload\non every replica; durable revisions track DB mutations only. PostgreSQL must provide\none coherent writable primary, with transactional triggers intact. This does not\nprove behavior under split brain, lagging read replicas, hostile trigger removal,\nprocess suspension or clock discontinuities. Verification uses two real apps with\ndisposable PostgreSQL and mock upstreams, not a live cluster/provider certification."
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "account-deletion-and-local-revocation",
      children: "Account Deletion And Local Revocation"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Permitted account deletion cascades to personally owned database keys and requests\none local reload after commit. A successful response rejects those bearers on new\nrequests to the receiving instance. Team-owned and other users' keys and durable\nspend history survive (the deleted user's ledger foreign key becomes null).\nAlready-admitted requests/streams may finish. Workspace offboarding still only\nremoves management memberships/shares; it does not revoke distributed tokens.\nKey updates, deletes, rotations and revocations for keys hidden after offboarding\nnow return ", (0,jsx_runtime.jsx)(_components.code, {
        children: "404"
      }), ", not ", (0,jsx_runtime.jsx)(_components.code, {
        children: "403"
      }), ". This does not disable the key; an authorized\nmanager must still rotate or revoke it to stop accepting a distributed bearer."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Confirmed deletion responses carry ", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Aiproxy-User-Deleted: true"
      }), ",\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Aiproxy-User-ID"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Cache-Control: no-store"
      }), ", including\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "500 saved but activation failed"
      }), ". In that failure case the database deletion is\ndurable. Independent key refresh may already reject deleted bearers even if catalog\nactivation failed; otherwise the stale-serving deadline bounds admission. Inspect\nserver logs, repair the activation problem and reload with ", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), " or restart\nthe receiving server. Repeating DELETE returns ", (0,jsx_runtime.jsx)(_components.code, {
        children: "404"
      }), " and does not retry activation.\nIf the response was lost, reconcile account presence through the authorized user\nlist rather than assuming rollback. Rejections preserve the account and request\nno reload. Responses acknowledge one instance; other replicas reconcile independently."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "database-key-issuance-recovery",
      children: "Database Key Issuance Recovery"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Key creation now saves the key, owner and all grants atomically. Binding or\nauthorization rejection and key/grant write failures leave no partial issuance\nand request no reload. Successful commit requests activation once. A subsequent\nactivation or response-view failure is explicitly ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "saved"
      }), ", not rolled back:\ncreation and rotation supply ", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Aiproxy-Key-Saved: true"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Aiproxy-Key-ID"
      }), " and a\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "Location"
      }), " for the saved key, with the ID and recovery instruction in the error\nbody as well. Responses containing issuance results use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Cache-Control: no-store"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "If a one-time bearer was not delivered:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ol, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "Do not create another key under a different name. Read the saved ID from the\nheaders/body, or find the original globally unique name in the authorized key\nlist if the response was lost. A connection failure can leave the database\ncommit outcome unknown; missing saved headers do not prove nothing was saved."
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "Inspect logs and resolve any activation failure. The saved key's intended\nowner/grants are complete, but the receiving instance may still use its old\nruntime. There is no cluster-wide activation acknowledgement."
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Rotate that existing key using its management action or\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "POST /_internal/admin/keys/<key_id>/rotate"
        }), ". If you send workspace selectors,\nall must match the saved key's workspace. Securely distribute the returned\nbearer. Rotation keeps credential identity/workspace/grants and replaces the\nbearer after successful local activation. If rotation also saved without\ndelivering a usable response, repeat rotation on the same ID."]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The server never stores/replays plaintext inbound bearers; detail/list reads\nprovide only a display prefix. A duplicate-name creation returns ", (0,jsx_runtime.jsx)(_components.code, {
        children: "409"
      }), " without\nchanging the saved key or requesting a reload. Offboarding can remove the\noriginal caller's management access after commit; an authorized workspace/global\nadministrator must perform recovery in that case. See the\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/api-reference#atomic-key-issuance-and-bearer-recovery",
        children: "issuance API contract"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "managed-catalog-dependencies-and-cleanup",
      children: "Managed Catalog Dependencies And Cleanup"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.strong, {
        children: "Intentional compatibility change:"
      }), " managed provider deletion, disabling,\nmodel removal and inheritance/type/capability/protocol changes are rejected\nbefore durable commit if they invalidate a dependent alias or derivative.\nAliases must still resolve every target in their destination workspace and share\nat least one supported capability. A disabled derivative still requires its\nenabled, concrete, same-type base and any inherited models named by local policy\noverlays. There is no cascade, automatic retargeting or force-delete option."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The API returns the generic ", (0,jsx_runtime.jsx)(_components.code, {
        children: "400"
      }), " message\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "catalog dependency conflict; retarget or remove dependent aliases and providers first"
      }), ".\nNo dependency names, counts or credentials are returned. Rejection preserves\nprovider/model/alias/target rows and revisions, leaves a Copilot device flow ready,\nand requests no reload. Concurrent graph writes serialize on the workspace's\ndatabase lock, including alias/child creation, model replacement and Copilot\naggregate saves; validation rereads the saved graph, not old managed runtime\ninventory. Current effective static System bases remain usable only in System,\nand tenant destination/credential restrictions still apply."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "For planned cleanup:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ol, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "Retarget or delete aliases using the provider/model, including aliases targeting\na derivative that inherits that model."
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "Retarget or delete derivatives before removing/disabling their base or turning\nit into a derivative. Remove/retarget inherited model-policy overlays before\nremoving their base model, even on disabled derivatives."
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Apply the provider/model edit, then run ", (0,jsx_runtime.jsx)(_components.code, {
          children: "aiproxy validate --check-db"
        }), " and verify\nrouting before restart. If a concurrent dependent write won, reread and repeat\ncleanup rather than blindly retrying the destructive edit."]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Only affected dependencies are checked during a managed save, so unrelated\ncorrupted rows do not prevent repairing known references or deleting an\nunreferenced corrupt provider. Full startup/reload/preflight still validates the\nwhole catalog. A ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "valid committed edit"
      }), " can therefore return\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "500 saved but activation failed"
      }), " for an unrelated corrupt row, credential/file\nfailure or restart-only listener change. Repair that operational failure and\nreload; the valid edit remains saved. Provider DELETE, like provider/credential\nsaves, carries ", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Aiproxy-Catalog-Saved: true"
      }), " after commit, including activation\nfailure. This is database graph integrity, not replica convergence or live\nupstream compatibility verification. Direct SQL and HCL edits must maintain\nreferences themselves and pass the candidate binary's preflight before restart;\ndirect SQL must also follow the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "updated_at"
      }), " revision protocol."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "managed-reasoning-policy-storage-and-activation",
      children: "Managed Reasoning Policy Storage And Activation"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Existing databases require ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy migrate up"
      }), " for the additive nullable\nprovider/model policy columns. The migration does not rewrite/delete old model\nrows. Store only local intent: SQL NULL for absence, ", (0,jsx_runtime.jsx)(_components.code, {
        children: "{}"
      }), " for reset and sparse\nobjects for overrides. Stored JSON null is treated as absence; new writes use\nSQL NULL. Pre-feature derivative model rows with null policy remain inert legacy\nrows, not new model definitions or overlays."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Malformed stored policies, forbidden active overlays or a base-model removal\nthat leaves an overlay dangling reject startup/reload; the old runtime survives\na failed reload. This is not a silent corruption fallback. Correct the saved\ndeclaration/base inventory and reload. Credential-only edits preserve policies\nand cannot be used to change them."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The admin API exposes the full inherited model inventory, nullable local intent\nand normalized effective/source/inherited metadata. Omitted provider/alias policy\npreserves it, null removes it, and an object replaces it wholesale. In contrast,\nomitted ", (0,jsx_runtime.jsxs)(_components.strong, {
        children: ["or null ", (0,jsx_runtime.jsx)(_components.code, {
          children: "models"
        }), " preserves the whole collection"]
      }), "; arrays replace\nlocal definitions/overlays. Read-only inherited GET definitions must not be\nsubmitted as local derivative definitions. See\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/api-reference#encrypted-reasoning-policy-intent",
        children: "the exact managed update contract"
      }), "."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Metadata describes saved intent, not successful activation. Durable provider/\ncredential saves carry ", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Aiproxy-Catalog-Saved: true"
      }), ", including saved-but-\nactivation-failed outcomes; old serving state remains active on failure.\nImmediate activation applies to the receiving instance; durable revisions reconcile\nother replicas independently, with no cluster-wide acknowledgement.\nRoot remains static configuration and existing RBAC is unchanged. Managed\nprovider/model/alias web forms offer inherit, safe reset and sparse custom\npolicy controls; static rows expose read-only local intent and effective context."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Use reload for routing and auth changes, not for socket-level listener changes."
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "editing-database-providers-in-the-web-ui",
      children: "Editing Database Providers In The Web UI"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "The provider editor sends changed fields as a partial update. Both enabled\ntransitions, unchecked forwarding/healthcheck authorization, cleared strings and\ncleared local header lists are saved explicitly. Unchanged models and credential\nreferences are omitted. Leave the write-only API-key field blank to keep its stored\nsecret; entering a new value replaces it. Changing a reference path retains the\ndisplayed key/name, and clearing the path selects the default secrets file."
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Blank URL, user-agent and header-timeout overrides restore the applicable provider\nor root defaults; provider types without a default URL still require one. Turning\noff local user-agent forwarding or clearing local forwarded headers cannot opt out\nof independently enabled root forwarding. The form displays local database values,\nnot the merged effective root settings.\nThese defaults apply to database providers on startup and every successful reload;\nchanging a root setting does not rewrite the saved local fields."
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "For inherited database providers, the editor uses the base provider's models,\ntransport and healthcheck rather than asking for local model rows. Type must match\nthe static base; display name and credentials remain local, with a blank display\nname falling back to the base. The database provider's Enabled flag remains local.\nClearing Extends requires valid local settings and models before saving."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Provider and model encrypted-reasoning controls edit ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "local declarations"
      }), ", not\neffective metadata. Unchanged provider policy and model collections are omitted.\nInherit removes a local provider block with null; Safe reset writes ", (0,jsx_runtime.jsx)(_components.code, {
        children: "{}"
      }), "; Custom\nsends only declared members, preserving explicit false, empty mismatch strings,\nempty lists and retained raw pattern spelling. Omitted members use built-ins,\nnot lower-layer values. Pattern validation checks normalized UTF-8 byte lengths\n(4–256), at most 16 entries and normalized uniqueness before sending a write;\nblank pattern lines are errors, while a deliberately empty list selects built-ins."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Inherited models keep their definitions read-only while allowing existing-name\nlocal reasoning overlays. Replacement arrays retain other local policies and\nsend only name+policy overlays for derivatives; clearing all overlays sends ", (0,jsx_runtime.jsx)(_components.code, {
        children: "[]"
      }), "\nwithout deleting inherited inventory. Policy-bearing concrete/derived transitions\nrequire confirmation of the destination model/overlay array. Saved effective/\nsource/inherited context is read-only, not an unsaved preview or proof of activation."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["TLS ClientHello choices come from provider-type ", (0,jsx_runtime.jsx)(_components.code, {
        children: "tls_client_hello_selectors"
      }), "\nmetadata: native, bundled Chrome 133/Safari 16.0 and their approved aliases.\nOmitting the field preserves a concrete provider's selection; choosing Native\nexplicitly resets it. Inherited profiles are displayed without a local selector\noverride, and a concrete-to-derived save omits the TLS field to clear its old local\nselection. Static custom profiles are labeled static-only/read-only, with no file\npath or contents shown. Database providers cannot use custom files/inline recipes\nor inherit a static custom base, even for system administrators. Invalid TLS edits\nsave nothing; otherwise the existing saved-versus-activated outcomes still apply."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["An existing custom healthcheck remains selected because the current API cannot\nremove its block. Its path must stay nonempty. Clearing other scalar fields resets\nthem to the defaults shown in the form (GET, status 200, body ", (0,jsx_runtime.jsx)(_components.code, {
        children: "*"
      }), ", interval 30s,\ntimeout 5s, failure threshold 2, success threshold 1); unchecking authorization\nexplicitly saves false. Saving and reopening shows the API-normalized values."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "editing-database-aliases-in-the-web-ui",
      children: "Editing Database Aliases In The Web UI"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Enter one ", (0,jsx_runtime.jsx)(_components.code, {
        children: "provider/model"
      }), " target per line. Only the first slash separates the\nprovider from the model: ", (0,jsx_runtime.jsx)(_components.code, {
        children: "gateway/z-ai/glm-5.2"
      }), " keeps the complete model name\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "z-ai/glm-5.2"
      }), " when creating, saving or reopening an alias. Deeper names such as\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "gateway/group/family/model"
      }), " are supported too. Blank lines and surrounding provider/\nmodel whitespace are ignored; whitespace inside a name is invalid."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Each provider name and slash-separated model segment must start with a lowercase\nletter or digit, followed by lowercase letters, digits, dots, underscores or\nhyphens. Provider name ", (0,jsx_runtime.jsx)(_components.code, {
        children: "alias"
      }), " is reserved. Missing names, empty segments, repeated\nor trailing slashes and other separators produce a field error before submission.\nTarget errors identify the input line to correct."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Alternatively, supply comma-separated provider names and one full model name in\nthe shorthand fields. The same naming rules apply; list each provider once with\nno empty comma entries. Clear explicit targets before using shorthand, and supply\nboth shorthand fields. Saved shorthand reopens as the equivalent full target list."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Alias encrypted-reasoning controls share the provider/model local-member validation\nand inherit/reset/custom behavior. Unchanged policies are omitted even when routing\nfields change, preserving the exact saved declaration. Inherit explicitly sends\nnull to remove an override; Safe reset sends ", (0,jsx_runtime.jsx)(_components.code, {
        children: "{}"
      }), ", not an absent declaration.\nWithout an alias block, saved context is ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "target-dependent"
      }), ", not a built-in,\nglobal or first-target policy. An explicit alias block wins over selected targets\nand retains stripped bodies through normal failover; otherwise each target evaluates\nthe original admitted body with its own policy. Recovery permits only one extra\nattempt across the whole request. Read-only context describes saved state, not\nunsaved edits or proof of runtime activation."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "database-key-spend-and-quota-resets",
      children: "Database Key Spend And Quota Resets"
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "spending-contract-owner-quotas-not-funded-workspace-caps",
      children: "Spending Contract: Owner Quotas, Not Funded Workspace Caps"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.strong, {
        children: "This release does not support a funded workspace cap or a hard spending\nbound."
      }), " Workspace ownership and usage reporting establish routing/reporting\nscope, not a funded pool, payer assignment or workspace budget authority.\nThe proxy does not assign financial responsibility: payment remains outside\nproxy configuration under the operator's/provider's external agreement.\nUser/team ", (0,jsx_runtime.jsx)(_components.code, {
        children: "budget_micros"
      }), " settings are admission thresholds against recorded\nestimated spend, not prepaid balances or guarantees about upstream invoices.\nThere is no workspace budget quota endpoint or workspace quota scope."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.table, {
      children: [(0,jsx_runtime.jsx)(_components.thead, {
        children: (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.th, {
            children: "Credential"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Durable attribution with multi-tenancy enabled"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Owner quota scope"
          })]
        })
      }), (0,jsx_runtime.jsxs)(_components.tbody, {
        children: [(0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: "User-owned DB key"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Immutable key/workspace IDs and authenticated owner user"
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["That user's spend across their keys ", (0,jsx_runtime.jsx)(_components.strong, {
              children: "in that workspace"
            }), ", plus per-public-model TPM"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: "Team-owned DB key"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Immutable key/workspace IDs and authenticated owner team"
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["That team's spend across its keys ", (0,jsx_runtime.jsx)(_components.strong, {
              children: "in that workspace"
            }), ", plus per-public-model TPM"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: "Ownerless DB key"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Key/workspace IDs; neither user nor team"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "None, even if shared with users/teams"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: "Static/HCL client"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "No entries in the DB spend ledger; separate rolling usage labels/identity (System inventory when hosted)"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "None from DB quotas; separate request-rate policy can apply"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: "Anonymous/file-only request"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "No entries in the DB spend ledger; separate process-local usage"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "None; hosted inference requires authenticated workspace scope"
          })]
        })]
      })]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The DB schema permits at most one owner. Sharing grants management access,\nnot a new charging scope or knowledge of who actually used a distributed bearer.\nOmitting ", (0,jsx_runtime.jsx)(_components.code, {
        children: "owner_type"
      }), " when a workspace/global administrator issues a key creates\nan ownerless key; an ordinary member defaults to their own user ownership.\nAdministrators may explicitly select a workspace-member user or local team;\nnon-administrators may issue only personal keys for themselves or team keys for\nteams they administer. Labels and browser roles do not establish a payer."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.strong, {
        children: "Quota authority:"
      }), " A workspace administrator (or global system administrator)\ncan set/reset member user and local team budgets and set TPM ceilings.\nAn ordinary user can read their own quota and change its effective TPM within\na positive administrator ceiling; a team administrator can do the same for\ntheir team. Ordinary team members may read, not edit, team quotas.\nSelf/team administrators cannot set budgets, reset spend or set ceilings by\nvirtue of those roles. A zero ceiling imposes no ceiling on an effective setting;\neffective zero falls back to the ceiling, rather than disabling a positive\nceiling. These permissions concern ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "owner"
      }), " quotas, not a workspace-wide budget."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.strong, {
        children: "Admission and overshoot:"
      }), " A missing or zero budget is unlimited. A positive\nbudget rejects new admissions with ", (0,jsx_runtime.jsx)(_components.code, {
        children: "403 budget_exceeded"
      }), " when cached lifetime\nowner spend minus the reset offset (floored at zero) reaches the threshold.\nTPM checks the requested public model (including an alias name) against completed\ntokens in this process's trailing one-minute window, using positive effective\nTPM or else the ceiling. Exhaustion returns ", (0,jsx_runtime.jsx)(_components.code, {
        children: "429 tpm_exceeded"
      }), ".\nNeither check reserves tokens/money, predicts request cost, or atomically commits\nadmission with a charge. Concurrent requests can all pass before any completes;\na single long request or stream can overshoot by itself. Admission does not\ncancel admitted work or stop a stream at the threshold. Usage is recorded at\ncompletion, not as tokens stream. There is no promised maximum overshoot."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.strong, {
        children: "Accounting gaps:"
      }), " Ordinary inference persists available result usage only\nfor downstream ", (0,jsx_runtime.jsx)(_components.code, {
        children: "2xx"
      }), " responses. A failed attempt, interrupted stream or upstream\nbillable operation is not guaranteed to have complete reported result usage.\nNo positive recognized usage means no ledger entry; durable request counts are\ntherefore not all admissions. Tokens use positive ", (0,jsx_runtime.jsx)(_components.code, {
        children: "total_tokens"
      }), ", otherwise\nprompt plus completion. Missing model pricing, unavailable cost calculation or\ntotal-only usage can record tokens with zero cost. Incomplete configured rates\ncan underprice usage; cost is calculated from reported categories using the\nadmitted catalog's pricing and truncated to integer micro-USD. Zero ledger cost\ndoes not establish free upstream service. No missing-data reservation or invoice\nreconciliation is implemented. Ledger-write failures are logged; ordinary\nrequests are not undone and there is no durable retry queue. Peer deferred\nfinalization reports sink failures separately, not a funded reservation system."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.strong, {
        children: "Lifetimes and replicas:"
      }), " Durable ledger amounts are stored at completion;\nprice edits do not reprice those entries. Owner budgets use lifetime sums minus\nexplicit reset offsets, not a calendar billing period. The separate\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "GET /v1/billing/usage"
      }), " rolling estimate expires near 24 hours, can reprice with\ncurrent prices and resets on restart; it is neither the quota ledger nor an\ninvoice. Spend caches last 30 seconds per tracker and are not updated by each\ncompletion; a quota edit invalidates only the receiving tracker. Replicas share\nthe DB ledger, not cached spend, TPM windows or atomic reservations. Restart\nloses TPM history; it does not erase durable spend. A fresh replica can read\nrecorded exhaustion while another still admits against fresh cached headroom.\nReplica credential/catalog convergence is a separate deployment requirement;\neven convergence does not turn these thresholds into financial bounds."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Any future funded-cap feature is ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "deferred, not current release readiness"
      }), ".\nIt would first require an explicit payer/coverage/authority contract for every\ncredential type; atomic cross-replica reservation before dispatch (including\nstreams and retries); settlement and reconciliation rules; fail-closed rules\nfor missing usage/prices and store outages; and recovery/idempotency rules for\ncancellation, deletion, lost completions, crashes and reservation expiry.\nNo such financial policy or implementation is supplied by this release."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "deletion-and-resets",
      children: "Deletion And Resets"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "With multi-tenancy enabled, deleting an inbound key preserves its recorded spend\nand user/team owner attribution. Requests already admitted with that key still\ncan record available usage when they finish, including streamed responses,\nprovided the workspace and owner still exist and the ledger write succeeds. Creating a\nreplacement key, even with the same name, does not restore the owner's budget;\nscope totals survive spend-cache refresh and server restart. Sharing a key does\nnot transfer its spend to the other users or teams with access."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Deleting the ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "owner account/team"
      }), " is different from deleting only a key.\nExisting ledger entries retain key/workspace/tokens/cost, but their deleted\nuser/team reference becomes null and is no longer included in that owner's\nscope sum. Already-admitted work retains the old authentication snapshot;\na new ledger insert referring to the deleted owner fails its foreign key.\nIt is not automatically retried or reattributed to an ownerless scope. The\nrolling usage event can still be recorded under its admitted key/workspace\nidentity. Account-deletion revocation does not cancel admitted work or guarantee\na durable late charge. Workspace deletion cascades ledger and key identities\nand also prevents their late writes. Preserve external billing records if\naccount/workspace deletion must not affect financial evidence."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["A workspace administrator can explicitly reset a user/team budget's spend\nwith ", (0,jsx_runtime.jsx)(_components.code, {
        children: "reset_spend: true"
      }), " on its quota endpoint. Resetting records an offset against\nthe current total; it does not delete historical usage. A request whose usage is\nrecorded after the reset counts against the new budget, even if it started before\nthe reset or its key has been deleted. Budget checks retain their existing\n30-second cache and completion-based accounting; already-admitted requests may\nexceed the budget."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Quota policy reads distinguish missing rows (unlimited) from storage errors.\nWhen required budget/TPM rows cannot be read, or spend cannot be read for a\npositive budget with a cold or expired cache, new inference requests return JSON\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "503"
      }), " ", (0,jsx_runtime.jsx)(_components.code, {
        children: "quota_unavailable"
      }), " before any upstream call. This also applies to SSE\nrequests, which receive JSON rather than a started stream. Storage causes are\nlogged server-side; the response contains no database details. Retry after\nstorage recovers. Actual budget exhaustion remains ", (0,jsx_runtime.jsx)(_components.code, {
        children: "403"
      }), " ", (0,jsx_runtime.jsx)(_components.code, {
        children: "budget_exceeded"
      }), ", and\nactual TPM exhaustion remains ", (0,jsx_runtime.jsx)(_components.code, {
        children: "429"
      }), " ", (0,jsx_runtime.jsx)(_components.code, {
        children: "tpm_exceeded"
      }), " with ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Retry-After"
      }), "."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["A fresh spend-cache entry remains usable within its existing 30-second TTL,\nincluding for budget denial. Failed refreshes neither cache zero nor extend an\nexpired entry. Policy rows are still read on each request, even with fresh\ncached spend. A genuinely missing or zero budget needs no spend read for\nadmission; static HCL credentials do not acquire database quota dependencies.\nAdmin quota views read current spend even without a budget and fail with a\ncontrolled ", (0,jsx_runtime.jsx)(_components.code, {
        children: "500"
      }), " if the data is unavailable. Admin edits stop on failed policy\nreads; if an edit saves successfully but its response view cannot be read, the\nerror explicitly says the quota was saved. Inspect the view after recovery\nbefore repeating that edit."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "The forward database migration retains key and workspace UUIDs for accounting,\nwithout retaining deleted credentials. These identities and the ledger remain\nuntil the workspace is deleted. Previously erased spend cannot be recovered\nby the migration."
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "peer-deferred-transport-v1",
      children: "Peer Deferred Transport v1"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Use the ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/configuration#peer-deferred-transport-v1",
        children: "two-role configurations"
      }), "\nand ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/api-reference#peer-deferred-transport-v1",
        children: "versioned wire contract"
      }), ".\nThe only replaced leg is:"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-text",
        children: "end client → caller proxy → finite peer controls → executor proxy → upstream\n"
      })
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "The end-client and executor–upstream connections still have their own deadlines\nand intermediary idle limits. This is not durable job scheduling, Batch, or\nResponses background mode."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Caller transport is selected per resolved model, including each alias attempt.\nUse model-level ", (0,jsx_runtime.jsx)(_components.code, {
        children: "deferred_transport"
      }), " to keep ordinary and deferred chat models\nunder one provider/credential. An explicit local provider block remains a\ncompatibility default; a model block replaces it wholesale using standard defaults\nfor omitted fields. There is no model opt-out from a provider default: remove that\ndefault when migrating to mixed models. Receiver eligibility stays provider-only\nand additive; it does ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "not"
      }), " turn ordinary requests for its models into jobs.\nSee the ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/configuration#caller-policy",
        children: "mixed-model pair and migration rules"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "streaming-and-deployment",
      children: "Streaming And Deployment"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The executor keeps the original ", (0,jsx_runtime.jsx)(_components.code, {
        children: "stream"
      }), " flag. Reads are immediate, finite byte\nsnapshots, ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "not long polls"
      }), ". JSON delivery waits for the complete terminal\nmanifest; SSE delivery starts when the selected adapter head is available and\nretrieves output incrementally. The retained bytes are exactly the existing\nadapter's output, including native SSE where passthrough applies. No synthetic\nSSE IDs, events, heartbeats or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "[DONE]"
      }), " are added."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Polling adds latency (normally at least the empty-poll interval). A silent\nupstream remains silent to the end client. Incomplete peer transfers are discarded\nand retried at the same byte cursor only after a complete frame can be validated.\nThe terminal SHA-256 verifies all retained bytes, but cannot undo bytes already\ndelivered to a streaming client. A failure after downstream headers/bytes are\ncommitted terminates that stream; it never splices in another inference. Peer\ncursor recovery is not an end-client reconnect/resume session."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Deploy compatible executors ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "before enabling caller opt-ins"
      }), ". A positive,\nversion-1 capability for the configured executor public model is required before\nsubmission. Missing capabilities or wrong versions mean zero submissions; opted-in\nchat never silently falls back to ordinary transport. An ordinary upstream ", (0,jsx_runtime.jsx)(_components.code, {
        children: "202"
      }), "\nis not a job acknowledgment.\nModels without an effective caller opt-in continue to call ordinary routes,\neven if that executor/model also accepts private jobs. Responses and embeddings\nremain ordinary even on opted-in caller models."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Route capability discovery, submit/replay, reads, status, result and DELETE to\nthe ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "same executing process"
      }), ", using sticky routing or a dedicated executor.\nExpose the versioned private routes through the trusted TLS edge without caching\nor redirects; preserve their authentication and protocol markers. An external\npath mount must be stripped before the executor listener. Shared databases or\nRedis provider health do not share job storage."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "All job data, generations, tickets and dedup evidence are in memory. Restart,\nreplica replacement or rolling deployment loses them, even if external inference\nor billing continues. v1 provides no replica failover, restart recovery,\nexactly-once external inference or billing-stop guarantee. Drain the old process\nrather than moving its controls to a replacement."
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "independent-deadlines",
      children: "Independent Deadlines"
    }), "\n", (0,jsx_runtime.jsxs)(_components.table, {
      children: [(0,jsx_runtime.jsx)(_components.thead, {
        children: (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.th, {
            children: "Limit"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Scope / default"
          })]
        })
      }), (0,jsx_runtime.jsxs)(_components.tbody, {
        children: [(0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: ["Executor ", (0,jsx_runtime.jsx)(_components.code, {
              children: "execution_timeout"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Whole job, from commit; root 10m, narrowed by receiver/eligible alias limits"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: ["Executor ", (0,jsx_runtime.jsx)(_components.code, {
              children: "retention"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Terminal result retention, from sealing; 2m, never renewed by reads"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: ["Peer ", (0,jsx_runtime.jsx)(_components.code, {
              children: "control_timeout"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Headers and complete finite body read/write; 5s on each role, bounded by advertised policy and remaining caller wait"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: ["Caller ", (0,jsx_runtime.jsx)(_components.code, {
              children: "max_wait"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Discovery, submit recovery, polling, transfer and delays combined; 15m, starts before discovery"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: "Submission ticket window"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "30s to admit an absent qualified attempt; not an execution deadline"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: ["Executor ", (0,jsx_runtime.jsx)(_components.code, {
              children: "finalization_timeout"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Terminal completion plus 5s, including queue wait; remote completion work must honor this deadline"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: "Upstream header timeout"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Existing root/provider setting, default 90s; only waits for inference response headers"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: "Listener timeouts"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Inbound header/idle/write settings; listener changes require restart"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: "End-client / other intermediary limits"
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Unchanged; may expire before any configured peer limit"
          })]
        })]
      })]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Execution uses an app-owned deadline independent of the submit connection.\nPolls extend neither execution nor retention, and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "max_wait"
      }), " is not a retention\nlease. Slow readers can lose retained output before finishing. Setting listener\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "write = \"0s\""
      }), " removes that listener write timeout, not client, ingress or upstream\ntimeouts. The private handler still enforces finite control I/O deadlines."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Empty polls delay by the greater of ", (0,jsx_runtime.jsx)(_components.code, {
        children: "poll_interval"
      }), " and peer advice clamped to\n50ms–2s. Transient transport/transfer failures and control ", (0,jsx_runtime.jsx)(_components.code, {
        children: "429"
      }), "/", (0,jsx_runtime.jsx)(_components.code, {
        children: "503"
      }), " can retry\nwithin both caller budgets, using full-jitter exponential backoff from 100ms,\ncapped at 2s. Other control errors fail closed. Control ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Retry-After"
      }), " is polling\nadvice, not a model cooldown."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "ownership-cancellation-and-release",
      children: "Ownership, Cancellation And Release"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Every control, including DELETE and accepted submit replay, authenticates against\nthe ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "current activated inference auth policy"
      }), " and checks the current allowlist\nfor the admitted public name. Capabilities and new submissions check workspace\nownership of the current model and the entire alias pool. Accepted replays and\ncontrols must match the job's admitted owner and workspace; they do not\nre-resolve, reselect, or require a current catalog entry for that job's target.\nRevocation denies further access but does not undo already-started work. A peer\ncredential for a hosted HCL receiver's System models must be scoped to System."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "A static owner is the named client plus tenant. Token rotation preserves\nownership but rejects the old token; reusing a client name/tenant reuses identity."
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "A database inbound key owns work by its key ID and workspace ID, including\nthe all-zero ID for System. Rotation preserves ownership; a replacement key\nis a different owner."
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "Anonymous requests and dashboard/admin JWTs cannot access peer controls."
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Unknown/different-owner jobs return ", (0,jsx_runtime.jsx)(_components.code, {
          children: "404 job_unavailable"
        }), ". Current model denial\nreturns ", (0,jsx_runtime.jsx)(_components.code, {
          children: "403"
        }), ", without revealing a result or permitting deletion."]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["A shared peer credential identifies the ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "caller proxy"
      }), ", not end users behind\nit. Their jobs share that owner's limits and authorization at the executor;\ncaller-side user/tenant headers cannot establish executor ownership. Keep the\npeer credential separate from end-client and upstream credentials."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Controls forward no end-client credentials, cookies or arbitrary inference\nheaders. The submit header bag is bounded ordinary adapter metadata (JSON content\ntype, Accept, chosen inference user-agent and configured safe forwarded headers).\nThe executor uses its own upstream credentials and normal adapter policies.\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "forward_authorization"
      }), " is incompatible with either opt-in. The case-insensitive\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Aiproxy-Deferred"
      }), " / ", (0,jsx_runtime.jsx)(_components.code, {
        children: "X-Aiproxy-Deferred-*"
      }), " namespace is reserved, rejected in\ngeneric forwarding configuration and stripped from inference header bags.\nTLS/proxy behavior remains configured per provider; private controls forbid\n", (0,jsx_runtime.jsx)(_components.strong, {
        children: "all"
      }), " redirects, even same-origin redirects. Health/discovery never submit jobs."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Once a receipt is known, the caller makes one best-effort DELETE on cancellation\nor delivery completion. It has an independent fresh control deadline and does not\nuse the canceled request context or retrieval budgets. A lost receipt may leave\nno job ID to delete. DELETE promptly seals/revokes appends and releases retained\ndata; a known repeated release returns ", (0,jsx_runtime.jsx)(_components.code, {
        children: "204"
      }), ". It cannot prove the external\nprovider stopped work or charging. Execution deadlines and terminal TTL remain\ncleanup backstops even if DELETE fails or current authorization prevents it."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Deletion/expiry retains protected dedup tombstones, not result bodies. A caller\nthat has begun submit freezes its generation, signed ticket, attempt key and\nprepared request. Lost acknowledgments can retry only that same qualified submit.\nNever recover an accepted or indeterminate control failure by refreshing the\nticket/key, starting ordinary inference or choosing another alias target."
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "resource-bounds",
      children: "Resource Bounds"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Admission reserves job/running/owner/dedup capacity, the full output allowance,\ninput and work memory, and finalization credit ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "before"
      }), " ", (0,jsx_runtime.jsx)(_components.code, {
        children: "202"
      }), ". There is no\ninference queue. Saturation can occur below ", (0,jsx_runtime.jsx)(_components.code, {
        children: "max_running"
      }), " or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "max_jobs"
      }), " because\nmemory, per-owner capacity, control slots and outstanding finalization ownership\nalso constrain admission. Accepted records/tombstones are not evicted early to\nmake room."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "max_memory_bytes"
      }), " accounts feature-owned live capacity/reservations, including\ndecoded/base64 submit scratch, request rewrites/redaction, parser/translation\nwork, output slabs, control frames/readers and completion snapshots. It is ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "not\na total Go heap/RSS or ordinary-connection limit"
      }), ". Output uses 32 KiB slabs;\neach finite read copies at most 64 KiB rather than retaining a deleted full\nbuffer. Fixed allowances include 512 KiB/control slot, 64 KiB/job metadata,\n4 KiB/dedup record and 1 KiB/owner bucket."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Deferred-only structural bounds are JSON depth 64 / 16384 tokens; SSE line\n256 KiB / event 1 MiB / 1024 data lines; and control JSON depth 8 / 2048 tokens.\nRequired translated parsing fails explicitly on overflow. Optional passthrough\nusage inspection can stop inspecting an oversized event without changing its\ndelivered bytes. Buffered upstream bodies still obey the effective result ceiling."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Payload capture is absent when logging is off and otherwise limited by both the\nconfigured capture prefix and effective request/result ceilings.\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "payload_log.max_body_bytes = 0"
      }), " does ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "not"
      }), " make deferred snapshots unbounded.\nOn growth/structural/capture-work failure, the job fails explicitly, cancels/closes\nits source and finalizes once. It may retain an exact failed stream prefix, never\na truncated success. Ordinary non-deferred adapter limits are unchanged."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Non-delete controls have fixed global 100/s (burst 200) and per-owner 20/s\n(burst 40) buckets, at most four in flight per owner and one active control per\njob. DELETE has two reserved global slots, global 8/s (burst 16) and per-owner\n2/s (burst 4) buckets. Owner tables are bounded by ", (0,jsx_runtime.jsx)(_components.code, {
        children: "max_entries"
      }), "; idle, job-free\nowners can be reclaimed after one minute, not evicted to reset live limits."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "peer-reload-and-finalization",
      children: "Peer Reload And Finalization"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Accepted execution retains its admitted catalog, credentials, endpoint,\ntransports, alias attempts and completion resources through a runtime lease.\nPer-job deadlines/limits stay frozen; current auth/model policy still governs\ncontrols. Failed reloads leave jobs and resources intact."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Caller model policy also reloads on ", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), ". New requests use the activated\nmodel opt-ins, provider compatibility defaults, endpoint and credentials.\nAlready admitted jobs and committed streams keep their original peer,\ncredential, caller options and runtime resources through delivery/cleanup.\nMoving or removing a caller model block changes new requests only; it never\nconverts an admitted attempt into synchronous inference or a fresh alias attempt."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["To disable new execution, remove the root ", (0,jsx_runtime.jsx)(_components.code, {
        children: "deferred"
      }), " block ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "and all receiver\nblocks"
      }), " in a valid reload. Capabilities/new admissions then stop, while existing\nauthenticated status/read/result/DELETE and protected submit replay drain under\nthe last resource/control policy, even if opt-ins disappeared. Re-enablement and\ncapacity reductions are checked against live ownership. Reducing global/owner\njob, running, admission, entry, control or memory capacity below reservations\nrejects activation; jobs are not evicted to fit."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Two fixed app-owned completion workers handle at most ", (0,jsx_runtime.jsx)(_components.code, {
        children: "max_jobs"
      }), " outstanding\nrecords, with credit reserved at admission. Known in-memory completion/usage is\npublished once. Remote health/quota/payload completion has a deadline from\nterminal sealing plus ", (0,jsx_runtime.jsx)(_components.code, {
        children: "finalization_timeout"
      }), ", ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "including queue wait"
      }), ". Failed or\nexpired persistence is reported, not retried into duplicate accounting."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Local filesystem payload I/O has ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "no hard cancellation guarantee"
      }), ": operation\nassumes local OS/filesystem calls complete in bounded time. A blocked call can\noccupy one of the two workers and its resource lease, applying admission\nbackpressure; no unbounded timeout goroutines or replacement workers are spawned.\nShutdown first stops admission and cancels sources, then waits within the app's\nshutdown budget (default 10s), reporting incomplete cleanup rather than falsely\nfreeing live ownership. Runtime resources retire only after their last lease."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "peer-diagnostics-and-metrics",
      children: "Peer Diagnostics And Metrics"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Separate peer control failures from provider inference outcomes. Typed\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "DeferredControlError"
      }), " failures (negotiation, admission/control pressure,\nindeterminate acceptance, lost retrieval, limits or deadlines) do not trigger\ngeneric alias/encrypted-reasoning inference retries, provider-health mutation or\nmodel cooldown. A ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "definite terminal provider HTTP/transport outcome before\ndownstream commitment"
      }), " retains ordinary configured inference retry rules;\ndirect requests never fail over. Original model retry advice is captured once\nat upstream headers and relayed as a remaining deadline, not restarted on replay.\nAfter downstream commitment, only the same job/cursor may be retrieved."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Polls, replay and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "202"
      }), " are control traffic, not inference successes. The executor\nrecords one inference completion/known usage; the caller records its client\ncompletion. Do not sum both as two external billable executions."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.table, {
      children: [(0,jsx_runtime.jsx)(_components.thead, {
        children: (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.th, {
            children: "Metric"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Type / labels"
          })]
        })
      }), (0,jsx_runtime.jsxs)(_components.tbody, {
        children: [(0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "aiproxy_deferred_admissions_total"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Counter, ", (0,jsx_runtime.jsx)(_components.code, {
              children: "outcome"
            }), " (including ", (0,jsx_runtime.jsx)(_components.code, {
              children: "accepted"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "replayed"
            }), " and bounded rejection types)"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "aiproxy_deferred_controls_total"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Counter, ", (0,jsx_runtime.jsx)(_components.code, {
              children: "route"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "outcome"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "aiproxy_deferred_delivery_errors_total"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Counter, ", (0,jsx_runtime.jsx)(_components.code, {
              children: "route"
            }), "; failed finite response transfers"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "aiproxy_deferred_jobs"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Gauge, ", (0,jsx_runtime.jsx)(_components.code, {
              children: "state"
            }), ": ", (0,jsx_runtime.jsx)(_components.code, {
              children: "running"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "headers_ready"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "completed"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "failed"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "cancelled"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "aiproxy_deferred_bytes"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Gauge, ", (0,jsx_runtime.jsx)(_components.code, {
              children: "kind"
            }), ": ", (0,jsx_runtime.jsx)(_components.code, {
              children: "fixed"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "input"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "output"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "work"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "ingress"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "reserved"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "retained"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "aiproxy_deferred_ownership"
            })
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Gauge, ", (0,jsx_runtime.jsx)(_components.code, {
              children: "kind"
            }), ": ", (0,jsx_runtime.jsx)(_components.code, {
              children: "jobs"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "running"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "admissions"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "entries"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "owners"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "controls"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "deletes"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "finalization_credits"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "finalizing"
            })]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "aiproxy_deferred_enabled"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Gauge; whether new admission is enabled"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "aiproxy_deferred_cancellations_total"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Counter; jobs sealed as cancelled"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "aiproxy_deferred_expirations_total"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Counter; retained results expired"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "aiproxy_deferred_finalization_failures_total"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Counter; failed/expired completion work"
          })]
        })]
      })]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Routes are ", (0,jsx_runtime.jsx)(_components.code, {
        children: "capabilities"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "submit"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "status"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "result"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "read"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "delete"
      }), " or\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "unknown"
      }), "; unrecognized outcomes collapse to ", (0,jsx_runtime.jsx)(_components.code, {
        children: "rejected"
      }), ". No request/job/attempt\nIDs, owners, tickets or credentials are metric labels. Byte categories overlap:\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "reserved"
      }), " is aggregate accounting and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "retained"
      }), " is available data within output\nreservations, not additional memory to sum. Store-backed gauges/counters require\nan initialized store; they remain available while it drains after disablement.\nStore state survives reload, not restart. Scrapes use the separate\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "#metrics-and-health",
        children: "metrics bearer token"
      }), "."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Look for ", (0,jsx_runtime.jsx)(_components.code, {
        children: "deferred control delivery failed"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "deferred inference finished"
      }), " and\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "deferred finalization failed"
      }), " diagnostics. Access/control logs can describe\nbounded private routes; ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "payload logs contain inference bodies only"
      }), ", never\npeer envelopes, base64 frames, tickets or control credentials. Completion logs\nretain existing credential redaction and guardrail body omission/redaction\npolicy; job storage is not a redacted payload log. Protect in-memory inference\ndata and payload sinks separately. See ", (0,jsx_runtime.jsx)(_components.a, {
        href: "#payload-logging",
        children: "payload logging"
      }), " and\nthe ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/api-reference#peer-control-errors",
        children: "caller-visible error table"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "metrics-and-health",
      children: "Metrics And Health"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The proxy exposes Prometheus metrics at ", (0,jsx_runtime.jsx)(_components.code, {
        children: "GET /metrics"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Coverage includes:"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "inbound request counts and latency"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "streaming counts and duration"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "provider selection counts"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "alias retry counts"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "alias in-flight gauges"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "provider health state"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "readiness state and reason"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "upstream request counts, latency, and response sizes"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "provider health backend error counts"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "provider health fallback counts by operation and reason"
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "/metrics"
      }), " requires a dedicated bearer token declared in a ", (0,jsx_runtime.jsx)(_components.code, {
        children: "metrics"
      }), " block:"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-hcl",
        children: "metrics {\n  token = env(\"AIPROXY_METRICS_TOKEN\")\n}\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "GET /metrics"
      }), " without a valid ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Authorization: Bearer <metrics token>"
      }), " header\nreturns ", (0,jsx_runtime.jsx)(_components.code, {
        children: "401"
      }), ". The metrics token is checked independently of API auth client\ntokens; API clients cannot scrape ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/metrics"
      }), " with their own credentials. An\nempty or missing token is rejected at config validation."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Transient transport failures, upstream request errors, and upstream ", (0,jsx_runtime.jsx)(_components.code, {
        children: "5xx"
      }), " responses can mark a provider unhealthy for routing and readiness decisions. Configured retryable ", (0,jsx_runtime.jsx)(_components.code, {
        children: "4xx"
      }), " statuses can trigger alias failover but do not mark providers unhealthy."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Alias upstream retry advice (", (0,jsx_runtime.jsx)(_components.code, {
        children: "retry-after-ms"
      }), ", else ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Retry-After"
      }), ") is tracked\nseparately from provider health as process-local per-target cooldown deadlines.\nIt is never shared across processes or via Redis, never marks providers\nunhealthy, and leaves skipped targets out of upstream attribution while the\nclient-facing ", (0,jsx_runtime.jsx)(_components.code, {
        children: "429"
      }), " stays visible in HTTP accounting and metrics."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "This health state is shared across requests within the same process."
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "shared-provider-health",
      children: "Shared Provider Health"
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Without extra config, provider health is in-process only."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["You can optionally configure Redis-backed shared health state with ", (0,jsx_runtime.jsx)(_components.code, {
        children: "provider_health"
      }), " so multiple instances can observe the same transient provider status."]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-hcl",
        children: "provider_health {\n  redis_url  = env(\"AIPROXY_REDIS_URL\")\n  key_prefix = \"aiproxy:provider-health\"\n  cooldown   = \"30s\"\n  cache_ttl  = \"30s\"\n}\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "cache_ttl"
      }), " (default 30s) bounds how long a stale in-process cache entry is\nreused for routing and readiness when the Redis backend becomes unreadable.\nWhen a Redis health read fails, routing, readiness, and dashboard snapshots fall\nback to the bounded in-process cache and fail open only when no fresh cache\nentry exists; both the backend error and the fallback reason are recorded as\nPrometheus metrics so degraded mode is observable."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Without Redis-backed sharing, each instance tracks transient health independently."
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "interactive-dashboard-lifecycle",
      children: "Interactive Dashboard Lifecycle"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy dashboard"
      }), " attaches to a running local server. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "q"
      }), " (outside search) or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Ctrl+C"
      }), " exits the\ncommand and stops its polling and in-flight requests. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Esc"
      }), " closes help, then a\ndetail, then a zoomed pane; at the main view it exits. Terminal initialization/I/O errors\nare returned by the command, and the TUI uses the command's configured input/output."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Initial attachment still fails clearly for an unreachable server, missing dashboard\nconfiguration, or invalid token. After successful attachment, transient transport,\ntimeout, malformed-snapshot, HTTP 408/429 and server errors preserve the last view.\nThe connection line shows ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "RECONNECTING"
      }), ", the local time of the last successful\nsnapshot, and the next retry time. Retries wait 2, 4, 8, 16, then at most 30 seconds\nafter failed attempts; successful snapshots resume the normal two-second interval.\nEach snapshot request has a two-second timeout. Connection state remains live while\ndisplay updates are paused."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "Ctrl+R"
      }), " requests a retry now in any pane; repeated presses during an active snapshot\nrequest coalesce into that request. Existing pane-local ", (0,jsx_runtime.jsx)(_components.code, {
        children: "r"
      }), " refresh actions remain\navailable. HTTP 401/403/404, redirects and other permanent endpoint denials show\n", (0,jsx_runtime.jsx)(_components.strong, {
        children: "DENIED"
      }), " and stop automatic snapshot retries and new pane RPCs. Fix the server and\npress ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Ctrl+R"
      }), " to probe again. The token/config are read only at attachment: quit and\nre-run ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy dashboard"
      }), " after changing local credentials or listener configuration.\nA successful probe reopens pane access; use pane-local refresh to retry a failed\npane list. Block decisions and take-once detail reads are never automatically replayed."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "dashboard-layout-and-keyboard-controls",
      children: "Dashboard Layout And Keyboard Controls"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The minimum supported terminal is ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "80 columns × 12 rows"
      }), ". Below 30 rows (including\n80×24), a compact layout shows only the focused pane. At 30 rows and above, providers,\nusage and the active bottom tab are stacked. ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Tab / Shift-Tab"
      }), " cycles forward/back\nthrough Providers → Usage → bottom pane, even in compact or zoomed layouts. Headers,\nrows and errors are fitted in terminal cells, including wide Unicode characters.\nThe footer keeps help/back/quit controls visible (apply/cancel/quit while editing), with a separate live\nconnection line. Narrow views abbreviate measurement legends; help explains them."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "◆"
      }), " marker identifies the pane receiving keyboard input; its selected row\nhas a full-width highlight. The active bottom tab is bracketed, with a filled\nhighlight when that pane has focus. Detail views replace the overview metrics\nwith a breadcrumb, a named back action and relevant keyboard controls. Section\nheadings, separators and muted field labels distinguish connection information,\nhealth, models, log messages and captured content without relying on color alone."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.table, {
      children: [(0,jsx_runtime.jsx)(_components.thead, {
        children: (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.th, {
            children: "Key"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "Action"
          })]
        })
      }), (0,jsx_runtime.jsxs)(_components.tbody, {
        children: [(0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "1"
            }), " / ", (0,jsx_runtime.jsx)(_components.code, {
              children: "2"
            }), " / ", (0,jsx_runtime.jsx)(_components.code, {
              children: "3"
            }), " / ", (0,jsx_runtime.jsx)(_components.code, {
              children: "4"
            }), " / ", (0,jsx_runtime.jsx)(_components.code, {
              children: "5"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Select Aliases / Logs / Payloads / Blocks / Requests and focus it"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "["
            }), " / ", (0,jsx_runtime.jsx)(_components.code, {
              children: "]"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Previous / next bottom tab in that order, wrapping at either end"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "Enter"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Open selected provider/bottom-row or Usage top-group detail; close an open detail"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "z"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Toggle focused-pane zoom from a list; details already occupy the body"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "Esc"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Close help, else detail, else zoom; otherwise quit"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "q"
            }), " / ", (0,jsx_runtime.jsx)(_components.code, {
              children: "Ctrl+C"
            })]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Quit, including from help/detail (", (0,jsx_runtime.jsx)(_components.code, {
              children: "q"
            }), " is text in search)"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "?"
            }), " / ", (0,jsx_runtime.jsx)(_components.code, {
              children: "h"
            })]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Open help; ", (0,jsx_runtime.jsx)(_components.code, {
              children: "?"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "h"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "Esc"
            }), " or ", (0,jsx_runtime.jsx)(_components.code, {
              children: "Enter"
            }), " closes it"]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "j/k"
            }), ", arrows, ", (0,jsx_runtime.jsx)(_components.code, {
              children: "PgUp/PgDn"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "Home/End"
            }), " (", (0,jsx_runtime.jsx)(_components.code, {
              children: "g/G"
            }), ")"]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Move/scroll the focused view; scroll help while help is open"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "+/-"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "J/K"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Resize the bottom pane in stacked layout"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "t/e/u"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Tenant / errors-only / public-upstream filters in focused Usage"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "l"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "o"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Level filter / order in focused Logs"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "s"
            }), " (or ", (0,jsx_runtime.jsx)(_components.code, {
              children: "e"
            }), "), ", (0,jsx_runtime.jsx)(_components.code, {
              children: "o"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "r"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Status filter / order / refresh in focused Payloads list"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "r"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Refresh focused Blocks list"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "p"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Pause/resume data in a pane or detail"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.td, {
            children: (0,jsx_runtime.jsx)(_components.code, {
              children: "Ctrl+R"
            })
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Retry the connection, including from help"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "/"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "Ctrl+U"
            })]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Search Requests/Logs/Payloads metadata / clear applied search"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "l"
            }), " / ", (0,jsx_runtime.jsx)(_components.code, {
              children: "v"
            }), " in Request detail"]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Exact-ID Logs / Payloads; Esc returns to Requests"
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: [(0,jsx_runtime.jsx)(_components.code, {
              children: "n"
            }), " / ", (0,jsx_runtime.jsx)(_components.code, {
              children: "N"
            }), " in Usage detail"]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Next / previous exact identity group"
          })]
        })]
      })]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Changing focus or tabs closes an open detail first and preserves list selection.\nFor remote details this cancels the read and discards late replies, including paused\nresults. Resizing and opening/closing help preserve the detail and selected record.\nEnter on Usage shows the top group's full tenant/client/model/operation/status;\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "n/N"
      }), " cycles every group, including the final rows. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "z"
      }), " zooms its list.\nHelp owns input: pane filters, pause, tab navigation and decisions cannot run behind\nit. An undersized-terminal warning also suppresses pane actions until resized."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Block-detail ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Right/Left"
      }), " (or ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "n/N"
      }), ") selects the next/previous finding. ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "a/s/d"
      }), " records allow\n(non-secret), redact (placeholder), or deny (keep blocking) for ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "only that finding's\nexact hash"
      }), ". The selected index, scope and status stay visible while scrolling.\nThe fixed action bar spells out ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Allow non-secret"
      }), ", ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Redact"
      }), " and ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Deny"
      }), ",\nand shows when decisions are pending, paused or unavailable. Numbered keys 1–5\nalways navigate tabs outside search and never record a decision."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "dashboard-payload-and-block-inspection",
      children: "Dashboard Payload And Block Inspection"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Payload and block text wraps to terminal cells, including long JSON strings, CJK,\ncombining characters and emoji. Use ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "j/k"
      }), ", ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "PgUp/PgDn"
      }), ", ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Home/End"
      }), " to inspect\nall retained text. The fixed header identifies the record and selected finding;\nwrapped row position and cap notice stay visible. Full IDs, hashes and metadata also\nappear in the scrollable body. Control bytes and invalid UTF-8 appear as escapes\ninstead of being interpreted as terminal commands. Resizing rewraps/clamps the\nposition without changing the selected record or finding."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Payload pretty output retains the existing ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "64 KiB"
      }), " cap. The view explicitly\nlabels pretty-output truncation and server request/upstream-request/response body\ntruncation flags. An unavailable flag is not proof of completeness. Block snippets\nare already server-capped (scanner default 512 bytes, further limited by configured\nquarantine snippet size); the existing response does not carry original lengths or\ntruncation flags, so its fixed notice says ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "truncation unknown"
      }), ". Wrapping cannot\nrecover uncaptured text."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The Blocks list warns before Enter: a successful detail read ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "consumes the\ntake-once capture"
      }), "; closing it does not make it available again. Another operator,\nexpiry, or a canceled/failed read may also leave it unavailable. A decision persists\n", (0,jsx_runtime.jsx)(_components.strong, {
        children: "global future-match behavior for that hash"
      }), ", including identical hashes in other\nfindings/requests. It ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "never replays or resumes the blocked request"
      }), ". There is no\nbulk decision shortcut."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "While recording, finding selection is locked and further decisions are ignored;\nscroll/help/back/quit remain available. A successful acknowledgment suppresses the\nsame action for that hash during the open detail; another action may deliberately\nreplace it. Failures show that the outcome may be unknown (the server could have\npersisted before a connection failure); pressing a/s/d again deliberately retries.\nMissing/invalid hashes disable decisions; the TUI never hashes a possibly truncated\nsnippet as a substitute. Pause defers acknowledgments and prevents new decisions.\nClosing/navigation cancels outstanding work and discards late results; it cannot\nundo a decision already persisted by the server. No read or decision is automatically\nreplayed on reconnect/resume. Full text remains confined to authenticated operator\ndetail fetches, outside Requests metadata and search indexes."
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "dashboard-requests-and-search",
      children: "Dashboard Requests And Search"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsxs)(_components.strong, {
        children: ["5", ":Requests"]
      }), " shows the last ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "up to 200 completed inference operations"
      }), ", newest\nfirst, even with disk payload logging disabled. This is a process-local count cap,\nnot a time window or complete request history. It contains no prompts or credentials,\nand does not claim attempt or in-flight statistics. Enter inspects request ID,\ntenant/client, submitted public model, resolved provider/configured model, operation,\nsent HTTP status, duration and reported input/output/cache tokens. A zero token count\nmay mean unreported usage; unresolved targets and old-snapshot IDs are unavailable.\nDetail remains on the selected completion even if its list entry expires."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Recent diagnostic text is bounded before storage: request ID, tenant, client and\nprovider each retain up to ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "256 bytes"
      }), "; submitted/accounting/resolved model fields\neach up to ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "512 bytes"
      }), "; operation up to ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "64 bytes"
      }), ". UTF-8 truncation preserves\ncomplete characters. The detached strings total at most ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "2,624 bytes per entry"
      }), "\n(524,800 for 200 entries, excluding fixed overhead). This does not bound total\nprocess memory or the rest of the dashboard snapshot. Full routing, billing,\nrate and provider/P95 grouping retain their original semantics."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Affected Requests rows show ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "[truncated]"
      }), "; detail lists the shortened fields.\nSearch covers their retained prefixes only. If the ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "request ID"
      }), " was truncated,\nexact log/payload correlation is unavailable: ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "l/v"
      }), " stay in detail with an\nexplanation. Other shortened fields do not prevent correlation by an intact ID.\nOld snapshots without truncation metadata keep their existing behavior."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Request metadata is displayed literally: actual newlines, carriage returns, tabs\nand terminal controls appear as escapes such as ", (0,jsx_runtime.jsx)(_components.code, {
        children: "\\n"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "\\r"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "\\t"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "\\x1b"
      }), ".\nLiteral backslashes are doubled, so a submitted backslash-n displays as ", (0,jsx_runtime.jsx)(_components.code, {
        children: "\\\\n"
      }), ".\nPrintable Unicode is retained. Each completion stays on one summary row; Enter\nopens that selected completion, with wrapped, scrollable escaped detail.\nRequest/Usage identity detail, correlation labels and payload summary/ID labels\nuse a ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "512-source-byte per-value display cap"
      }), ". This preserves every newly retained\nrecent field; larger legacy/sibling values explicitly show\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "[display clipped at 512 bytes]"
      }), ". This is separate from server ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "[truncated]"
      }), " flags.\nSearch and exact-ID correlation still use original retained values, not the display\nescapes: typing ", (0,jsx_runtime.jsx)(_components.code, {
        children: "\\n"
      }), " searches for a literal backslash-n, not an actual newline."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Press ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "/"
      }), " in Requests, Logs or Payloads. Search ANDs space-separated, case-insensitive\nsubstrings; use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "field:value"
      }), " for one metadata field. Examples:\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "client:ci tenant:team-a status:500"
      }), " or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "id:request-123"
      }), ". Supported fields:"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Requests: ", (0,jsx_runtime.jsx)(_components.code, {
          children: "id"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "client"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "tenant"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "model"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "resolved"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "provider"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "status"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "op"
        }), "."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Logs: ", (0,jsx_runtime.jsx)(_components.code, {
          children: "id"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "level"
        }), " (structured metadata, not flattened attributes or body text)."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Payloads: ", (0,jsx_runtime.jsx)(_components.code, {
          children: "id"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "model"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "resolved"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "provider"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "status"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "method"
        }), ", ", (0,jsx_runtime.jsx)(_components.code, {
          children: "path"
        }), "."]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Bare terms search all supported fields. Unknown fields match nothing. Search combines\nwith Requests ", (0,jsx_runtime.jsx)(_components.code, {
        children: "e"
      }), " errors-only, Logs level, and Payloads status filters. The applied\nfilter and no-match state are visible; ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Ctrl+U"
      }), " clears search in the focused list.\nPayload status changes preserve a matching selected identity or clamp to the nearest\nremaining row immediately. While the replacement list is loading, Enter waits for\nthe visible list before opening detail.\nThe editor holds at most ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "256 printable characters"
      }), ". Arrows, Home/End,\nBackspace/Delete edit; ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Enter"
      }), " applies, ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Esc"
      }), " cancels to the prior filter,\nand ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Ctrl+U"
      }), " clears the edit. q/p/h/?/numbers/brackets are text while editing;\nCtrl+C still quits and Ctrl+R retries. Leave the editor to open help or pause.\nSearch only filters already bounded metadata; it never searches payload bodies or\nfetches more history. Cached search and request/usage detail work while paused."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["From Request detail, ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "l"
      }), " opens exact-ID logs and ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "v"
      }), " opens exact-ID payloads.\nTarget filters are temporarily bypassed; their settings and selected row return\nafterward. Enter inspects a matching row; Esc closes it, then another Esc restores\nRequest detail/scroll/zoom. Ordinary tab/focus navigation exits this return workflow.\nLogs may be disabled, expired or missing structured IDs on older servers. Payloads\nmay be disabled, never captured, expired or outside the latest ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "100"
      }), " entries;\nthe pane explains what is known, without expanding retention. Duplicate caller IDs\ncan match several records. Resume before a remote payload read; late replies after\nclosing correlation are discarded."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "dashboard-provider-diagnostics",
      children: "Dashboard Provider Diagnostics"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Focus ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Providers"
      }), ", move with arrows or ", (0,jsx_runtime.jsx)(_components.code, {
        children: "j/k"
      }), " (", (0,jsx_runtime.jsx)(_components.code, {
        children: "PgUp/PgDn"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "Home/End"
      }), " also work),\nand press ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "Enter"
      }), ". The ", (0,jsx_runtime.jsx)(_components.code, {
        children: ">"
      }), " cursor follows the provider name across refreshes and\nenabled/disabled group changes. If a provider disappears, its open detail reports\nremoval; returning to the list selects the nearest surviving row. ", (0,jsx_runtime.jsx)(_components.code, {
        children: "z"
      }), " still zooms\nthe list. Details wrap and scroll even at 80×12; pause freezes their data and clock."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Provider detail includes name/display/type, sanitized effective endpoint, enabled\nand routing-health state, upstream header timeout, configured probe method/path,\nexpected HTTP status, interval/timeout and failure/success thresholds. Probe state\nis the stored threshold state; the last HTTP status and reason describe the latest\ncheck and can differ while a threshold is being reached. Last-check age comes from\nthe stored check timestamp, never snapshot receipt time. Pending, absent probe,\ndisabled provider and unavailable old-server metadata are distinguished. No aliases\nare needed to inspect a provider. Models show public-to-upstream mappings, protocol\nand capabilities from the active catalog; an empty native-provider protocol means\nit is not separately configured."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The list's ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "HOST"
      }), " is the configured hostname, with no DNS/network work in rendering\nor navigation. Endpoint/probe URLs omit userinfo, query strings and fragments. Only\nstandard API/health path segments are retained; other segments show URL-encoded\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "[redacted]"
      }), " to avoid exposing path credentials. Invalid URLs are redacted wholesale.\nRaw probe error text becomes a bounded category (timeout, DNS, connection refused,\nTLS, transport error) or a safe status/body-mismatch reason. Credentials, credential\nreferences, probe expected bodies and authorization settings are not diagnostic\ntransport fields."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Alias detail carries the actual session-affinity configuration and effective header\nnames, including defaults; absent old-server metadata is ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "unknown"
      }), ", not disabled.\nIts counters remain ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "provider-wide lifetime"
      }), ", repeated when targets share a\nprovider; they are not target-specific or alias-specific counts."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "dashboard-stable-inspection-and-pause",
      children: "Dashboard Stable Inspection And Pause"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Refresh keeps the top provider/usage row and selected alias/payload/block by identity.\nIt also keeps the top cursor-list row when that row and the selection can still fit\nin the viewport. If a row disappears, its old position is clamped to the remaining\nlist; selection visibility takes priority. Usage identity includes tenant, client,\nmodel, operation and status. A selected tenant remains selected when other tenants\narrive or reorder; if it disappears, the filter returns to ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "all tenants"
      }), ".\nPayload order changes preserve the selected request. Logs follow new arrivals until\nyou move away; pinned logs stay selected by sequence ID. Changing log order resumes\nfollow in that order."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Press ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "p"
      }), " in a pane or detail to freeze incoming data and the display clock,\nincluding uptime, health, logs, measurement windows, payload/block rows, details and\ndecision acknowledgments. Connection status remains live and separately labeled.\nOnly the latest snapshot and latest accepted result per pane request type are held;\nresume applies them together in one UI update and advances the clock to the latest\ntick. Independent pane RPCs do not promise the same server measurement instant."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "While paused, browse cached rows and use local usage/log filters or ordering. Resume\nbefore requesting a remote refresh, payload status filter, new payload/block detail,\nor block decision; these keys do not queue work while paused. A previously unvisited\npane begins loading on resume. In-flight results wait for resume, and closing a\ndetail discards its buffered result. Closing/reopening an ID or changing a remote\nfilter rejects obsolete replies. Take-once block reads and decisions are never\nautomatically repeated; an already consumed capture can return unavailable on a\ndeliberate reopen."
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "dashboard-metrics-and-cost-estimates",
      children: "Dashboard Metrics And Cost Estimates"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.strong, {
          children: "GLOBAL rates:"
        }), " requests/second over the last 60 and 300 complete seconds,\nplus one-minute error, 429 and token totals. The 15-minute graph contains 15\nconsecutive one-minute request totals, oldest on the left. Counters use one-second\nbuckets, include completed requests (including failures/unresolved models), and\ndo not depend on the 200 recent-request cap. The ongoing second appears when it\ncompletes; normal snapshot polling adds up to approximately two seconds. Idle\nminute tokens become zero. Errors exclude 429; throttling is shown separately."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.strong, {
          children: "Provider counters:"
        }), " global process-lifetime requests/errors/429/tokens. The\nsame provider-wide lifetime scope applies to counters shown under alias targets.\nThese do not reconcile to rolling usage/cost after old billing buckets expire."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.strong, {
          children: "P95/n:"
        }), " nearest-rank P95 latency and the number of positive-duration samples\nfor that provider among up to 200 received recent completions across all providers.\nThis is a capped sample with ", (0,jsx_runtime.jsx)(_components.strong, {
          children: "no time window"
        }), ", not a minute percentile or a\nlifetime percentile. ", (0,jsx_runtime.jsx)(_components.code, {
          children: "n/a/0"
        }), " means no positive-duration sample; idle samples remain."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: [(0,jsx_runtime.jsx)(_components.strong, {
          children: "USAGE and EST$:"
        }), " retained rolling 24-hour usage and estimated USD at current\nconfigured prices. Retention uses minute buckets: a bucket remains while its\nstart is at or after ", (0,jsx_runtime.jsx)(_components.code, {
          children: "snapshot time - 24h"
        }), ". Individual events can therefore expire\nalmost a minute early. ", (0,jsx_runtime.jsx)(_components.code, {
          children: "t"
        }), "/", (0,jsx_runtime.jsx)(_components.code, {
          children: "e"
        }), " select tenant/error usage; global rates and provider\ncounters ignore those filters. ", (0,jsx_runtime.jsx)(_components.code, {
          children: "u"
        }), " switches between public and resolved upstream\nusage over the same retention window, preserving tenant/client dimensions."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["These dashboard views are authorized ", (0,jsx_runtime.jsx)(_components.strong, {
          children: "global operator aggregates"
        }), ", not\ncredential-scoped billing reads. Their intentional label aggregation does not\ngrant an inference bearer access to any other key/workspace. Internal accounting\nretains immutable identities; dashboard serialization explicitly combines\noperator rows without exposing credential IDs. Metrics gain no credential-ID\nor workspace-ID labels."]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Alias estimates use the actual retained public-model/tenant/client/operation/status\nattribution. Direct traffic and other aliases sharing a target are not charged\nagain. Unused targets do not affect the estimate. ", (0,jsx_runtime.jsx)(_components.code, {
          children: "-"
        }), " means unavailable (missing\nattribution, a needed price, or no retained usage), not free. A provider estimate\nis its complete retained subtotal, not a sum of only priced models; another\nprovider's price gap does not hide its own fully attributed/priced subtotal."]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.code, {
        children: "GET /v1/billing/usage"
      }), " instead filters DB requests by the admitted immutable\nkey/workspace pair before returning rows or joining alias costs. Earlier labels\nremain visible to that same key after edits and rotation; a deleted/recreated key\nstarts a distinct history. Ordinary and deferred completions retain their admitted\nidentity and label snapshot even across reload or deletion. HCL tenant reporting\nremains static/System-only, and file-only anonymous reporting remains unfiltered.\nWorkspace-wide reads require explicit management/operator authority, not matching\nlabels or the roles of a key's creator. See ", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/api-reference#usage-and-scope",
        children: "usage scope"
      }), ".\nBoth the API and dashboard show a ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "rolling, process-local estimate, not an invoice"
      }), ";\nrestart loses this window and replicas do not share it. The durable quota ledger\nis separate and retains its existing immutable key/workspace attribution."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Older servers without the additive rate/billing snapshot data display unavailable\nmeasurements. The TUI does not estimate rates from recent requests or costs from\nlifetime totals. Paused/stale views retain the received measurement window; the\nconnection line separately reports local refresh/reconnect activity."
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "dashboard-transport-security",
      children: "Dashboard Transport Security"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy dashboard"
      }), " command and the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/_internal/dashboard/*"
      }), " HTTP endpoints\nshare the proxy listener."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Listener addresses are TCP bind addresses in ", (0,jsx_runtime.jsx)(_components.code, {
          children: "host:port"
        }), " form, not URLs."]
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "The dashboard command is local-only. It connects over loopback plain HTTP with\nbearer authentication and refuses concrete non-loopback listener hosts."
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "HTTPS and remote dashboard URLs are not supported by the current configuration\nmodel. Remote dashboard access requires a future explicit transport design."
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["Repeated invalid dashboard tokens are rate limited with ", (0,jsx_runtime.jsx)(_components.code, {
          children: "429"
        }), " and a\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "Retry-After"
        }), " header."]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The embedded web dashboard is served at ", (0,jsx_runtime.jsx)(_components.code, {
        children: "/"
      }), " when a ", (0,jsx_runtime.jsx)(_components.code, {
        children: "web_ui"
      }), " block\nis present. Use ", (0,jsx_runtime.jsx)(_components.code, {
        children: "aiproxy webui"
      }), " to print that URL after probing that a\nrunning server answers with the UI (", (0,jsx_runtime.jsx)(_components.code, {
        children: "--open"
      }), " also launches the default\nbrowser). The UI's live views call the same ", (0,jsx_runtime.jsx)(_components.code, {
        children: "dashboard"
      }), "-gated\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "/_internal/dashboard/*"
      }), " APIs as the TUI. With multi-tenancy enabled, the Web UI\nuses the signed-in system administrator's session and never falls back to a\nsaved dashboard token. With multi-tenancy disabled, the Web UI uses the token\nentered on its Token page. The TUI uses its dashboard token in either mode.\nOrdinary accounts and workspace administrators cannot access these global\noperator surfaces with their account sessions."]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Within a loaded browser tab, changing accounts, changing/removing the dashboard\ntoken, or selecting another workspace clears sensitive cached data and open\ndetail/dialog state. Delayed responses from the previous context are discarded.\nAccount replacement also resets the selected workspace. A successful normal\ntoken refresh preserves the current account's cache and workspace; a failed\nrefresh clears the account session. Sign out clears the local account, workspace\nselection, and dashboard token immediately, even if server-side session revocation\nis delayed or fails. Dashboard tokens are installed only after successful validation.\nThese transitions are local to the current tab; other already-open tabs do not\nautomatically synchronize their in-memory sessions."
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "security-defaults",
      children: "Security Defaults"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "API keys and client bearer tokens are never logged"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "prompt and response bodies should be redacted or omitted from standard logs"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "request IDs are emitted for correlation"
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "logging",
      children: "Logging"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Use the optional ", (0,jsx_runtime.jsx)(_components.code, {
        children: "logging"
      }), " block to control structured log verbosity and request lifecycle access logging."]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-hcl",
        children: "logging {\n  level      = \"info\"\n  access_log = true\n}\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["When ", (0,jsx_runtime.jsx)(_components.code, {
        children: "access_log = true"
      }), ", request logs include events for request receipt, upstream provider/model selection and completion, and the final response or streaming start and end."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h3, {
      id: "payload-logging",
      children: "Payload logging"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The optional nested ", (0,jsx_runtime.jsx)(_components.code, {
        children: "payload_log"
      }), " block records request/response headers\nand bodies as JSONL (one JSON object per line per inference request). It is\ndisabled by default. Each entry carries three sides: ", (0,jsx_runtime.jsx)(_components.code, {
        children: "request"
      }), " (inbound\nheaders and body as received), ", (0,jsx_runtime.jsx)(_components.code, {
        children: "upstream_request"
      }), " (headers and body actually\nsent upstream, after model rewrites and provider translation; present only\nwhen an upstream call was made, so alias retries log the final attempt), and\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "response"
      }), " (the upstream reply, or the proxy's own error on early rejections).\nCredential headers (", (0,jsx_runtime.jsx)(_components.code, {
        children: "Authorization"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "x-api-key"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "x-goog-api-key"
      }), ", cookies)\nare redacted on every side, and bodies covered by an ingress-guardrail policy\n(chat completions, responses, messages) are omitted from the request and\nupstream request sides unless ", (0,jsx_runtime.jsx)(_components.code, {
        children: "redact_guardrail_bodies"
      }), " is enabled."]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-hcl",
        children: "logging {\n  level      = \"info\"\n  access_log = true\n\n  payload_log {\n    enabled        = true\n    dir            = \"/var/log/aiproxy/payloads\"\n    rotation       = \"daily\"\n    retention      = \"168h\"\n    max_body_bytes = 1048576\n\n    mongodb {\n      uri        = env(\"AIPROXY_PAYLOAD_MONGO_URI\")\n      database   = \"aiproxy\"\n      collection = \"payloads\"\n      timeout    = \"5s\"\n    }\n  }\n}\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["With ", (0,jsx_runtime.jsx)(_components.code, {
        children: "redact_guardrail_bodies = true"
      }), " and an ingress guardrail policy enabled,\nguardrail-covered request bodies are logged with gitleaks-flagged text replaced\nby the guardrail ", (0,jsx_runtime.jsx)(_components.code, {
        children: "redact_placeholder"
      }), " instead of being omitted. The split is\ndecision-aware: the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "request"
      }), " side masks every flagged occurrence (determined\nby the scan, independent of quarantine decisions), while the ", (0,jsx_runtime.jsx)(_components.code, {
        children: "upstream_request"
      }), "\nside shows the body that was actually sent upstream — so after an operator\nallows a finding as non-secret and the client resends, the literal text appears\non the upstream side; ", (0,jsx_runtime.jsx)(_components.code, {
        children: "redact"
      }), " decisions appear as the placeholder; requests\nstill blocked or denied never reach upstream, so those entries carry no\nupstream side. Audit-mode requests proceed upstream, so their upstream side\ncontains flagged text verbatim. Bodies that were never scanned (early\nrejections before the guardrail scan) or scans that could not complete\n(unparsable or multipart bodies, oversize text, captures cut off by the\nfindings cap) stay omitted on both sides. Redaction operates on decoded JSON,\nincluding JSON-encoded tool arguments, and safely escapes the replacement while\npreserving JSON numbers. Bodies that exceed the 128-level rewrite nesting bound\n(including embedded JSON) or cannot be completely rewritten stay omitted on both\nsides. Because masking depends on the scanner's coverage and rules, opting in\naccepts that unscanned or unrecognized secrets could reach the log; keep the\noutput directory protected either way."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The logging setting never selects guardrail admission behavior. Fingerprint\nexceptions apply with or without quarantine/logging, but an incomplete capture\ncannot clear block-mode findings through exceptions. Exactly-at-cap captures\nremain complete when no findings were dropped. A block-mode ", (0,jsx_runtime.jsx)(_components.code, {
        children: "redact"
      }), " decision\nthat cannot be rewritten safely returns ", (0,jsx_runtime.jsx)(_components.code, {
        children: "400 scan_incomplete"
      }), "; audit mode instead\nforwards the original body and omits both logged request sides. Standard response\ncapture remains unchanged; response scanning/redaction is not provided by this\nsetting."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The disk backend (", (0,jsx_runtime.jsx)(_components.code, {
        children: "dir"
      }), ") and the MongoDB backend (", (0,jsx_runtime.jsx)(_components.code, {
        children: "mongodb"
      }), ") are enabled\nindependently: set ", (0,jsx_runtime.jsx)(_components.code, {
        children: "dir"
      }), " for JSONL files, ", (0,jsx_runtime.jsx)(_components.code, {
        children: "uri"
      }), " for one MongoDB document per\nrequest with the same JSON field names, or both to fan out to both. When\nenabled, at least one backend is required. Recording is best-effort and never\nfails a request; a bad MongoDB URI fails startup fast instead."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["The dashboard and TUI payload viewer read from the disk backend only: with\nMongoDB-only logging (no ", (0,jsx_runtime.jsx)(_components.code, {
        children: "dir"
      }), "), the viewer reports payload logging as\ndisabled."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Files are split by datetime so no single file grows without bound: ", (0,jsx_runtime.jsx)(_components.code, {
        children: "daily"
      }), "\nrotation writes ", (0,jsx_runtime.jsx)(_components.code, {
        children: "payload-YYYYMMDD.jsonl"
      }), " and ", (0,jsx_runtime.jsx)(_components.code, {
        children: "hourly"
      }), " writes\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "payload-YYYYMMDD-HH.jsonl"
      }), " (UTC) under ", (0,jsx_runtime.jsx)(_components.code, {
        children: "dir"
      }), " (", (0,jsx_runtime.jsx)(_components.code, {
        children: "0600"
      }), " files, ", (0,jsx_runtime.jsx)(_components.code, {
        children: "0700"
      }), "\ndirectory). ", (0,jsx_runtime.jsx)(_components.code, {
        children: "retention"
      }), " (default 7 days, ", (0,jsx_runtime.jsx)(_components.code, {
        children: "\"168h\""
      }), ") controls how long files are\nkept: files older than the retention window are removed on rotation and by an\nhourly sweep; ", (0,jsx_runtime.jsx)(_components.code, {
        children: "\"0s\""
      }), " disables expiry. Bodies larger than ", (0,jsx_runtime.jsx)(_components.code, {
        children: "max_body_bytes"
      }), " per\nside are truncated with ", (0,jsx_runtime.jsx)(_components.code, {
        children: "\"truncated\": true"
      }), " (", (0,jsx_runtime.jsx)(_components.code, {
        children: "0"
      }), " stores full bodies), and\nsensitive headers (", (0,jsx_runtime.jsx)(_components.code, {
        children: "authorization"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "proxy-authorization"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "cookie"
      }), ",\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "set-cookie"
      }), ", ", (0,jsx_runtime.jsx)(_components.code, {
        children: "x-api-key"
      }), ") are stored as ", (0,jsx_runtime.jsx)(_components.code, {
        children: "[REDACTED]"
      }), ". Applied\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "/docs/configuration#fixed-upstream-headers",
        children: "fixed upstream headers"
      }), " are masked in\nthe proxy's upstream-request header capture, not in upstream logs or echoed\nresponse bodies."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Only enable payload logging when you can protect the output directory:\nbodies contain prompts and completions. Changes apply on ", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), " reload."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["Deferred inference additionally obeys its effective request/result and work\nceilings; a configured full-body capture does not remove those bounds. Peer\ncontrol envelopes/polls are not payload entries. See\n", (0,jsx_runtime.jsx)(_components.a, {
        href: "#peer-diagnostics-and-metrics",
        children: "peer diagnostics and finalization"
      }), "."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "secret-handling",
      children: "Secret Handling"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["When ", (0,jsx_runtime.jsx)(_components.code, {
        children: "api_key_ref"
      }), " is used, the default key file path is:"]
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsx)(_components.li, {
        children: (0,jsx_runtime.jsx)(_components.code, {
          children: "$XDG_CONFIG_HOME/aiproxy/keys.json"
        })
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["or ", (0,jsx_runtime.jsx)(_components.code, {
          children: "~/.config/aiproxy/keys.json"
        })]
      }), "\n"]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "Mount this file read-only in production deployments."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["GitHub Copilot logins live beside that file as ", (0,jsx_runtime.jsx)(_components.code, {
        children: "copilot-<name>.json"
      }), "\nsidecars (", (0,jsx_runtime.jsx)(_components.code, {
        children: "0600"
      }), ", restrictive parent directory). ", (0,jsx_runtime.jsx)(_components.code, {
        children: "credential_ref.path"
      }), "\ndefaults to the same secrets path; mount the secrets directory (not just\n", (0,jsx_runtime.jsx)(_components.code, {
        children: "keys.json"
      }), ") when Copilot providers are configured, and reload with ", (0,jsx_runtime.jsx)(_components.code, {
        children: "SIGHUP"
      }), "\nor a restart after every ", (0,jsx_runtime.jsx)(_components.code, {
        children: "login"
      }), " or sidecar rotation."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "mock-only-copilot-verification",
      children: "Mock-only Copilot Verification"
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: [(0,jsx_runtime.jsx)(_components.strong, {
        children: "Hermetically verified; live GitHub compatibility unverified."
      }), " From the repo\nroot, with the repository Go/pnpm toolchain and dependencies installed, run these\ncommands serially. Finish the UI build before Go checks read embedded assets:"]
    }), "\n", (0,jsx_runtime.jsx)(_components.pre, {
      children: (0,jsx_runtime.jsx)(_components.code, {
        className: "language-sh",
        children: "make web-build\ngo test -race ./internal/copilotlogin ./cmd/aiproxy ./internal/config ./internal/app ./internal/provider -count=1\ngo test ./internal/httpapi ./internal/e2e -run Copilot -count=1\nmake integration\nAIPROXY_BINARY=\"$PWD/dist/aiproxy\" go test -tags=integration ./internal/integration -run GitHubCopilot -count=1 -v\n"
      })
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["No real client ID, account, or browser authorization is needed. Binary\nintegration runs on Linux. The final command forces the Copilot binary cases\nto execute uncached and shows their names. Managed Responses and Messages\npersistence and reload checks in ", (0,jsx_runtime.jsx)(_components.code, {
        children: "internal/app"
      }), " require the test PostgreSQL database\n(", (0,jsx_runtime.jsx)(_components.code, {
        children: "AIPROXY_TEST_DATABASE_URL"
      }), "); they skip when it is absent."]
    }), "\n", (0,jsx_runtime.jsxs)(_components.table, {
      children: [(0,jsx_runtime.jsx)(_components.thead, {
        children: (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsx)(_components.th, {
            children: "Layer"
          }), (0,jsx_runtime.jsx)(_components.th, {
            children: "What the checks establish"
          })]
        })
      }), (0,jsx_runtime.jsxs)(_components.tbody, {
        children: [(0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: ["Protocol/persistence unit tests (", (0,jsx_runtime.jsx)(_components.code, {
              children: "internal/copilotlogin"
            }), "; command ", (0,jsx_runtime.jsx)(_components.code, {
              children: "login_test.go"
            }), ")"]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Success, pending/slowdown, denial/expiry, cancellation, malformed/oversized responses, redirect/network errors, secret redaction, file permissions, unsafe destinations and independent writers."
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: ["Native Responses and Messages (", (0,jsx_runtime.jsx)(_components.code, {
              children: "internal/provider"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "internal/httpapi"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "internal/app"
            }), ")"]
          }), (0,jsx_runtime.jsx)(_components.td, {
            children: "Mock paths and headers, native JSON/SSE and usage, cancellation, upstream errors, operation gating and alias retries, plus managed model edit and reload with the test database."
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: ["Composed in-process (", (0,jsx_runtime.jsx)(_components.code, {
              children: "cmd/aiproxy"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "TestCopilotMockProvisioningAndRecovery"
            }), ")"]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["Real ", (0,jsx_runtime.jsx)(_components.code, {
              children: "runLoginCopilot"
            }), " command orchestration with injected local issuer/time, persisted sidecar, scripted configure/validate and models commands, real App handler over a local HTTP server, configured/upstream model distinction, JSON/SSE, simulated 401/403 revocation, failed/cancelled re-login preservation, successful re-login, failed-reload rollback and explicit reload recovery."]
          })]
        }), (0,jsx_runtime.jsxs)(_components.tr, {
          children: [(0,jsx_runtime.jsxs)(_components.td, {
            children: ["Real binary (", (0,jsx_runtime.jsx)(_components.code, {
              children: "internal/integration"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "TestBinaryGitHubCopilot*"
            }), ")"]
          }), (0,jsx_runtime.jsxs)(_components.td, {
            children: ["CLI flag constraints, real ", (0,jsx_runtime.jsx)(_components.code, {
              children: "serve"
            }), ", ", (0,jsx_runtime.jsx)(_components.code, {
              children: "models --upstream"
            }), ", static inventory, default chat JSON/SSE, unsupported-operation rejection, 401/403 and sidecar rotation, rejected/successful SIGHUP reloads. Binary tests provision synthetic sidecars directly through ", (0,jsx_runtime.jsx)(_components.code, {
              children: "Save"
            }), "; they do ", (0,jsx_runtime.jsx)(_components.strong, {
              children: "not"
            }), " run device authorization in the child process."]
          })]
        })]
      })]
    }), "\n", (0,jsx_runtime.jsx)(_components.p, {
      children: "The composed test uses the existing in-process issuer seam, not a public mock\nflag. Its transport refuses non-loopback dials. The new binary recovery fixture\nroutes unexpected non-loopback HTTP(S) through a rejecting local proxy; all\nintended service URLs are loopback. Tests close local servers, application\nresources, response bodies and child processes, and use automatically removed\ntemporary config/credential directories. They do not modify your saved login."
    }), "\n", (0,jsx_runtime.jsxs)(_components.p, {
      children: ["These checks simulate the upstream contract. They cannot establish direct-Bearer\nacceptance for your application, entitlement, actual model availability, required\nGitHub headers, token lifetime, or exchange/refresh needs. Live compatibility is\ndeferred separately in repository task ", (0,jsx_runtime.jsx)(_components.strong, {
        children: "COPILOT-LIVE-01"
      }), "\n(", (0,jsx_runtime.jsx)(_components.code, {
        children: "docs/tasks/20260927-102347-copilot-live-compatibility.md"
      }), "). Production login still\nrequires an explicitly supplied client ID and uses GitHub's fixed issuer URLs."]
    }), "\n", (0,jsx_runtime.jsx)(_components.h2, {
      id: "production-checklist",
      children: "Production Checklist"
    }), "\n", (0,jsx_runtime.jsxs)(_components.ul, {
      children: ["\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["enable ", (0,jsx_runtime.jsx)(_components.code, {
          children: "bearer_static"
        }), " auth unless the deployment is fully trusted"]
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "keep provider secrets out of the HCL file when possible"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "mount config and key files read-only"
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "when using static custom TLS profiles, mount recipe files read-only at their\nconfig-relative paths and validate replacements before reload; do not rely on\nClientHello matching as a provider/WAF-acceptance guarantee"
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["declare ", (0,jsx_runtime.jsx)(_components.code, {
          children: "metrics { token = env(\"AIPROXY_METRICS_TOKEN\") }"
        }), " and scrape\n", (0,jsx_runtime.jsx)(_components.code, {
          children: "GET /metrics"
        }), " with the configured bearer token"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["use ", (0,jsx_runtime.jsx)(_components.code, {
          children: "aiproxy dashboard"
        }), " only from the local host; remote dashboard access is\nunsupported until an explicit transport design is added"]
      }), "\n", (0,jsx_runtime.jsxs)(_components.li, {
        children: ["explicitly ", (0,jsx_runtime.jsx)(_components.code, {
          children: "enabled = false"
        }), " any provider you want to keep defined but\ninactive; missing credentials on enabled providers fail validation"]
      }), "\n", (0,jsx_runtime.jsx)(_components.li, {
        children: "use aliases for controlled failover instead of relying on direct model requests"
      }), "\n"]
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