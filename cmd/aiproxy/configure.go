package main

import (
	"bufio"
	"errors"
	"fmt"
	"io"
	"net/url"
	"os"
	"regexp"
	"strconv"
	"strings"
	"time"

	"charm.land/huh/v2"
	"charm.land/lipgloss/v2"
	"github.com/egose/aiproxy/internal/config"
	"github.com/egose/aiproxy/internal/configedit"
	"github.com/egose/aiproxy/internal/tlsprofile"
	"github.com/hashicorp/hcl/v2"
	"github.com/hashicorp/hcl/v2/hclsyntax"
	"github.com/spf13/cobra"
	"golang.org/x/term"
)

var envExprPattern = regexp.MustCompile(`^env\("[^"]+"\)$`)

type promptSession struct {
	in             *bufio.Reader
	rawIn          io.Reader
	out            io.Writer
	interactiveTUI bool
}

type topLevelBlock = configedit.TopLevelBlock
type providerInput = configedit.ProviderInput
type providerCredentialInput = configedit.ProviderCredentialInput
type providerModelInput = configedit.ProviderModelInput
type providerModelPricingInput = configedit.ModelPricingInput
type providerHealthcheckInput = configedit.ProviderHealthcheckInput
type listenerInput = configedit.ListenerInput
type authInput = configedit.AuthInput
type authRateLimitInput = configedit.AuthRateLimitInput
type authClientInput = configedit.AuthClientInput
type aliasInput = configedit.AliasInput
type aliasSessionAffinityInput = configedit.AliasSessionAffinityInput
type aliasEncryptedReasoningInput = configedit.AliasEncryptedReasoningInput
type aliasTargetInput = configedit.AliasTargetInput
type providerHealthInput = configedit.ProviderHealthInput
type loggingInput = configedit.LoggingInput

type listenerOptions struct {
	Name           string
	Address        string
	ReadHeader     string
	Idle           string
	Write          string
	NonInteractive bool
}

type authOptions struct {
	Name                string
	Mode                string
	RateLimitRPM        string
	RateLimitBurst      string
	Clients             []string
	ClientTokens        []string
	ClientTokenEnvs     []string
	ClientTenants       []string
	ClientAllowedModels []string
	NonInteractive      bool
}

type providerOptions struct {
	ProviderType              string
	Name                      string
	Extends                   string
	DisplayName               string
	BaseURL                   string
	TLSClientHello            string
	TLSClientHelloSpecFile    string
	HasTLSClientHello         bool
	HasTLSClientHelloSpecFile bool
	ConfigFilename            string
	UpstreamHeaderTimeout     string
	UserAgent                 string
	ForwardUserAgent          bool
	HasForwardUserAgent       bool
	ForwardHeaders            string
	HasForwardHeaders         bool
	ForwardAuthorization      bool
	HasForwardAuthorization   bool
	AllowInsecureBaseURL      bool
	HasAllowInsecureBaseURL   bool
	APIKey                    string
	APIKeyEnv                 string
	SecretsPath               string
	SecretsKey                string
	Credential                string
	CredentialPath            string
	Models                    []string
	ModelUpstreams            []string
	ModelDisplayName          []string
	ModelCaps                 []string
	ModelProtocols            []string
	HealthcheckPath           string
	HealthcheckMethod         string
	HealthcheckStatus         int
	HasHealthcheckStatus      bool
	HealthcheckBody           string
	HealthcheckInterval       string
	HealthcheckTimeout        string
	HealthcheckFailures       int
	HasHealthcheckFailures    bool
	HealthcheckSuccesses      int
	HasHealthcheckSuccesses   bool
	HealthcheckSendAuth       bool
	HasHealthcheckSendAuth    bool
	NoHealthcheck             bool
	Enabled                   bool
	HasEnabled                bool
	NonInteractive            bool
	BaseProviderNames         []string
	BaseProviderTypes         map[string]string
	Reasoning                 encryptedReasoningOptions
	ModelReasoning            modelReasoningOptions
	ReasoningOnly             bool
}

func isGitHubCopilotProviderType(providerType string) bool {
	return providerType == "github-copilot"
}

type aliasOptions struct {
	Name               string
	Algorithm          string
	Targets            []string
	Providers          []string
	Model              string
	AffinityHeaders    []string
	HasAffinityHeaders bool
	NoSessionAffinity  bool
	Reasoning          encryptedReasoningOptions
	ReasoningOnly      bool
	NonInteractive     bool
}

type providerHealthOptions struct {
	RedisURL       string
	KeyPrefix      string
	Cooldown       string
	CacheTTL       string
	NonInteractive bool
}

type loggingOptions struct {
	Level          string
	AccessLog      bool
	HasAccessLog   bool
	NonInteractive bool
}

type upstreamOptions struct {
	UpstreamHeaderTimeout string
	UserAgent             string
	HasUserAgent          bool
	ForwardUserAgent      bool
	HasForwardUserAgent   bool
	ForwardHeaders        string
	HasForwardHeaders     bool
	Reasoning             encryptedReasoningOptions
	NonInteractive        bool
}

func newConfigureCommand() *cobra.Command {
	var cfgPath string
	cmd := &cobra.Command{
		Use:   "configure",
		Short: "Interactively create or update config blocks",
		Long:  "Create, update, or delete top-level config blocks. Run `aiproxy configure` for a guided selector, or call a specific subcommand such as `aiproxy configure provider`. Use `--non-interactive` on block subcommands to script changes in CI or provisioning workflows. Peer deferred blocks have no CLI creation flags in v1: edit the config file directly; existing blocks are preserved by other edits.",
		Example: "aiproxy configure\n" +
			"aiproxy configure provider\n" +
			"aiproxy configure provider --config /etc/aiproxy/config.hcl --non-interactive --name backup --type openai-compatible --base-url https://llm.internal/v1 --secrets-key localai --api-key \"$LOCALAI_API_KEY\" --model qwen3-32b\n" +
			"aiproxy configure alias --config /etc/aiproxy/config.hcl --non-interactive --name chat_default --target primary/gpt-4o-mini --target backup/qwen3-32b",
		RunE: func(cmd *cobra.Command, args []string) error {
			for _, arg := range args {
				if strings.HasPrefix(strings.ToLower(arg), "deferred") {
					return deferredConfigureUnsupported()
				}
			}
			prompts := newPromptSession(cmd.InOrStdin(), cmd.OutOrStdout())
			choice, err := prompts.askChoice("Block to configure", []string{
				"provider", "alias", "auth", "listener", "upstream", "logging", "provider-health",
				configureDashboardMenu, configureMultiTenancyMenu,
			}, "provider")
			if err != nil {
				return err
			}
			resolvedConfigPath := cfgPath
			if resolvedConfigPath == "" {
				resolvedConfigPath = defaultConfigPath()
			}
			switch choice {
			case "listener":
				return runConfigureListener(&prompts, resolvedConfigPath, false, listenerOptions{})
			case "upstream":
				return runConfigureUpstream(&prompts, resolvedConfigPath, upstreamOptions{})
			case "auth":
				return runConfigureAuth(&prompts, resolvedConfigPath, false, authOptions{})
			case "alias":
				return runConfigureAlias(&prompts, resolvedConfigPath, false, aliasOptions{})
			case "logging":
				return runConfigureLogging(&prompts, resolvedConfigPath, false, loggingOptions{})
			case "provider-health":
				return runConfigureProviderHealth(&prompts, resolvedConfigPath, false, providerHealthOptions{})
			case configureDashboardMenu:
				return runConfigureDashboardUI(&prompts, resolvedConfigPath, dashboardUIOptions{})
			case configureMultiTenancyMenu:
				return runConfigureMultiTenancy(&prompts, resolvedConfigPath, multiTenancyOptions{})
			default:
				return runConfigureProvider(&prompts, resolvedConfigPath, false, providerOptions{})
			}
		},
	}
	cmd.SetFlagErrorFunc(func(cmd *cobra.Command, err error) error {
		if strings.Contains(strings.ToLower(err.Error()), "unknown flag: --deferred") {
			return deferredConfigureUnsupported()
		}
		return err
	})
	cmd.PersistentFlags().StringVar(&cfgPath, "config", "", "path to config file")
	cmd.AddCommand(newConfigureListenerCommand())
	cmd.AddCommand(newConfigureUpstreamCommand())
	cmd.AddCommand(newConfigureAuthCommand())
	cmd.AddCommand(newConfigureProviderCommand())
	cmd.AddCommand(newConfigureAliasCommand())
	cmd.AddCommand(newConfigureLoggingCommand())
	cmd.AddCommand(newConfigureProviderHealthCommand())
	cmd.AddCommand(newConfigureDashboardUICommand())
	cmd.AddCommand(newConfigureMultiTenancyCommand())
	return cmd
}

func newConfigureUpstreamCommand() *cobra.Command {
	var options upstreamOptions
	cmd := &cobra.Command{
		Use:   "upstream",
		Short: "Configure top-level upstream settings",
		Long:  "Configure root upstream defaults and reasoning policy. Policy-only edits do not require --upstream-header-timeout.\n\n" + encryptedReasoningHelp,
		Example: "aiproxy configure upstream\n" +
			"aiproxy configure upstream --config /etc/aiproxy/config.hcl --non-interactive --upstream-header-timeout 120s\n" +
			"aiproxy configure upstream --config /etc/aiproxy/config.hcl --non-interactive --upstream-header-timeout 120s --user-agent my-proxy/1.0 --forward-user-agent\n" +
			"aiproxy configure upstream --non-interactive --encrypted-reasoning-passthrough=false\n" +
			"aiproxy configure upstream --non-interactive --reset-encrypted-reasoning\n" +
			"aiproxy configure upstream --non-interactive --no-encrypted-reasoning",
		RunE: func(cmd *cobra.Command, args []string) error {
			options.HasUserAgent = cmd.Flags().Changed("user-agent")
			options.HasForwardUserAgent = cmd.Flags().Changed("forward-user-agent")
			options.HasForwardHeaders = cmd.Flags().Changed("forward-headers")
			options.Reasoning.readPresence(cmd)
			prompts := newPromptSession(cmd.InOrStdin(), cmd.OutOrStdout())
			return runConfigureUpstream(&prompts, inheritedConfigPath(cmd), options)
		},
	}
	cmd.Flags().StringVar(&options.UpstreamHeaderTimeout, "upstream-header-timeout", "", "root upstream_header_timeout")
	cmd.Flags().StringVar(&options.UserAgent, "user-agent", "", "root user_agent default (empty clears it when explicitly passed)")
	cmd.Flags().BoolVar(&options.ForwardUserAgent, "forward-user-agent", false, "root forward_user_agent default")
	cmd.Flags().Lookup("forward-user-agent").NoOptDefVal = "true"
	cmd.Flags().StringVar(&options.ForwardHeaders, "forward-headers", "", "root forward_headers default as comma-separated names (empty clears it when explicitly passed)")
	addEncryptedReasoningFlags(cmd, &options.Reasoning)
	cmd.Flags().BoolVar(&options.NonInteractive, "non-interactive", false, "fail instead of prompting for missing values")
	return cmd
}

func newConfigureListenerCommand() *cobra.Command {
	var deleteBlock bool
	var options listenerOptions
	cmd := &cobra.Command{
		Use:   "listener",
		Short: "Interactively create or replace the listener block",
		Example: "aiproxy configure listener\n" +
			"aiproxy configure listener --config /etc/aiproxy/config.hcl --non-interactive --name public --address :8080 --read-header-timeout 30s",
		RunE: func(cmd *cobra.Command, args []string) error {
			prompts := newPromptSession(cmd.InOrStdin(), cmd.OutOrStdout())
			return runConfigureListener(&prompts, inheritedConfigPath(cmd), deleteBlock, options)
		},
	}
	cmd.Flags().BoolVar(&deleteBlock, "delete", false, "delete the listener block")
	cmd.Flags().StringVar(&options.Name, "name", "", "listener name")
	cmd.Flags().StringVar(&options.Address, "address", "", "listener address")
	cmd.Flags().StringVar(&options.ReadHeader, "read-header-timeout", "", "listener read_header timeout")
	cmd.Flags().StringVar(&options.Idle, "idle-timeout", "", "listener idle timeout")
	cmd.Flags().StringVar(&options.Write, "write-timeout", "", "listener write timeout")
	cmd.Flags().BoolVar(&options.NonInteractive, "non-interactive", false, "fail instead of prompting for missing values")
	return cmd
}

func newConfigureAuthCommand() *cobra.Command {
	var deleteBlock bool
	var options authOptions
	cmd := &cobra.Command{
		Use:   "auth",
		Short: "Interactively create or replace the auth block",
		Example: "aiproxy configure auth\n" +
			"aiproxy configure auth --config /etc/aiproxy/config.hcl --non-interactive --name main --mode bearer_static --rate-limit-rpm 120 --client internal-app --client-token-env internal-app=AIPROXY_CLIENT_TOKEN",
		RunE: func(cmd *cobra.Command, args []string) error {
			prompts := newPromptSession(cmd.InOrStdin(), cmd.OutOrStdout())
			return runConfigureAuth(&prompts, inheritedConfigPath(cmd), deleteBlock, options)
		},
	}
	cmd.Flags().BoolVar(&deleteBlock, "delete", false, "delete the auth block")
	cmd.Flags().StringVar(&options.Name, "name", "", "auth block name")
	cmd.Flags().StringVar(&options.Mode, "mode", "", "auth mode")
	cmd.Flags().StringVar(&options.RateLimitRPM, "rate-limit-rpm", "", "rate_limit.requests_per_minute value")
	cmd.Flags().StringVar(&options.RateLimitBurst, "rate-limit-burst", "", "rate_limit.burst value")
	cmd.Flags().StringArrayVar(&options.Clients, "client", nil, "client name; repeat for multiple clients")
	cmd.Flags().StringArrayVar(&options.ClientTokens, "client-token", nil, "client token spec: name=value")
	cmd.Flags().StringArrayVar(&options.ClientTokenEnvs, "client-token-env", nil, "client token env spec: name=ENV_VAR")
	cmd.Flags().StringArrayVar(&options.ClientTenants, "client-tenant", nil, "client tenant spec: name=tenant")
	cmd.Flags().StringArrayVar(&options.ClientAllowedModels, "client-allowed-models", nil, "client allowed models spec: name=model1,model2")
	cmd.Flags().BoolVar(&options.NonInteractive, "non-interactive", false, "fail instead of prompting for missing values")
	return cmd
}

func newConfigureProviderCommand() *cobra.Command {
	var deleteBlock bool
	var options providerOptions
	cmd := &cobra.Command{
		Use:   "provider",
		Short: "Interactively create or update a provider block",
		Long:  "Configure a provider and its model definitions. Model reasoning flags use name=value and never create model definitions; for derivatives they create policy-only overlays of existing inherited models. --model and other model-definition flags retain their existing replacement semantics and remain forbidden on derivatives.\n\n" + encryptedReasoningHelp,
		Example: "aiproxy configure provider\n" +
			"aiproxy configure provider --config /etc/aiproxy/config.hcl --non-interactive --name backup --type openai-compatible --base-url https://llm.internal/v1 --secrets-key localai --api-key \"$LOCALAI_API_KEY\" --model qwen3-32b\n" +
			"aiproxy configure provider --config /etc/aiproxy/config.hcl --non-interactive --name zen --type opencode-zen --api-key-env OPENCODE_ZEN_API_KEY --model glm-5.3 --model-protocol glm-5.3=chat\n" +
			"aiproxy configure provider --non-interactive --name backup --encrypted-reasoning-on-caller-mismatch strip_and_retry\n" +
			"aiproxy configure provider --non-interactive --name backup --model-reasoning-passthrough qwen3-32b=false --model-reasoning-match-message 'qwen3-32b=invalid signature'\n" +
			"aiproxy configure provider --non-interactive --name backup --reset-model-reasoning qwen3-32b\n" +
			"aiproxy configure provider --non-interactive --name backup --no-model-reasoning qwen3-32b\n" +
			"aiproxy configure provider --config /etc/aiproxy/config.hcl --delete --name backup",
		RunE: func(cmd *cobra.Command, args []string) error {
			options.HasEnabled = cmd.Flags().Changed("enabled")
			options.HasForwardUserAgent = cmd.Flags().Changed("forward-user-agent")
			options.HasForwardHeaders = cmd.Flags().Changed("forward-headers")
			options.HasForwardAuthorization = cmd.Flags().Changed("forward-authorization")
			options.HasAllowInsecureBaseURL = cmd.Flags().Changed("allow-insecure-base-url")
			options.HasTLSClientHello = cmd.Flags().Changed("tls-client-hello")
			options.HasTLSClientHelloSpecFile = cmd.Flags().Changed("tls-client-hello-spec-file")
			options.HasHealthcheckStatus = cmd.Flags().Changed("healthcheck-expected-status")
			options.HasHealthcheckFailures = cmd.Flags().Changed("healthcheck-failure-threshold")
			options.HasHealthcheckSuccesses = cmd.Flags().Changed("healthcheck-success-threshold")
			options.HasHealthcheckSendAuth = cmd.Flags().Changed("healthcheck-send-authorization")
			options.Reasoning.readPresence(cmd)
			options.ReasoningOnly = reasoningOnlyFlags(cmd)
			prompts := newPromptSession(cmd.InOrStdin(), cmd.OutOrStdout())
			return runConfigureProvider(&prompts, inheritedConfigPath(cmd), deleteBlock, options)
		},
	}
	cmd.Flags().BoolVar(&deleteBlock, "delete", false, "delete a provider block")
	cmd.Flags().StringVar(&options.Name, "name", "", "provider name")
	cmd.Flags().StringVar(&options.ProviderType, "type", "", "provider type")
	cmd.Flags().StringVar(&options.Extends, "extends", "", "base provider name to inherit from")
	cmd.Flags().StringVar(&options.DisplayName, "display-name", "", "provider display_name")
	cmd.Flags().StringVar(&options.BaseURL, "base-url", "", "provider base_url")
	cmd.Flags().StringVar(&options.TLSClientHello, "tls-client-hello", "", "provider TLS ClientHello: native, chrome, chrome-133, safari, safari-16.0, or custom (omitted preserves existing)")
	cmd.Flags().StringVar(&options.TLSClientHelloSpecFile, "tls-client-hello-spec-file", "", "custom TLS ClientHello JSON reference, relative to the config file directory or absolute (static config only)")
	cmd.Flags().StringVar(&options.UpstreamHeaderTimeout, "upstream-header-timeout", "", "provider upstream_header_timeout")
	cmd.Flags().StringVar(&options.UserAgent, "user-agent", "", "provider user_agent override")
	cmd.Flags().BoolVar(&options.ForwardUserAgent, "forward-user-agent", false, "forward the inbound User-Agent header upstream (use --forward-user-agent=false to disable; default preserves existing)")
	cmd.Flags().StringVar(&options.ForwardHeaders, "forward-headers", "", "provider forward_headers as comma-separated names (empty clears it when explicitly passed)")
	cmd.Flags().BoolVar(&options.ForwardAuthorization, "forward-authorization", false, "forward the client's Authorization header upstream instead of configuring a provider key")
	cmd.Flags().BoolVar(&options.AllowInsecureBaseURL, "allow-insecure-base-url", false, "allow a non-loopback plain-HTTP base_url (cleartext upstream; for trusted in-cluster services)")
	cmd.Flags().StringVar(&options.APIKey, "api-key", "", "provider API key or secret value")
	cmd.Flags().StringVar(&options.APIKeyEnv, "api-key-env", "", "provider API key environment variable name")
	cmd.Flags().StringVar(&options.SecretsPath, "secrets-path", "", "secrets file path for api_key_ref")
	cmd.Flags().StringVar(&options.SecretsKey, "secrets-key", "", "secrets file key for api_key_ref")
	cmd.Flags().StringVar(&options.Credential, "credential", "", "saved GitHub Copilot login name from `aiproxy login github-copilot` (github-copilot only)")
	cmd.Flags().StringVar(&options.CredentialPath, "credential-path", "", "secrets file path locating the saved GitHub Copilot login sidecar (github-copilot only; defaults to the shared secrets path)")
	cmd.Flags().StringArrayVar(&options.Models, "model", nil, "model spec: name or name=upstream")
	cmd.Flags().StringArrayVar(&options.ModelUpstreams, "model-upstream", nil, "model upstream spec: name=upstream")
	cmd.Flags().StringArrayVar(&options.ModelDisplayName, "model-display-name", nil, "model display name spec: name=display")
	cmd.Flags().StringArrayVar(&options.ModelCaps, "model-capabilities", nil, "model capabilities spec: name=cap1,cap2 (github-copilot defaults to chat; opt into responses or messages)")
	cmd.Flags().StringArrayVar(&options.ModelProtocols, "model-protocol", nil, "model protocol spec: name=protocol (required for opencode-zen and opencode-go: chat, responses, messages, or gemini; gemini is zen-only)")
	addEncryptedReasoningFlags(cmd, &options.Reasoning)
	addModelReasoningFlags(cmd, &options.ModelReasoning)
	cmd.Flags().StringVar(&options.HealthcheckPath, "healthcheck-path", "", "healthcheck path relative to base_url (e.g. /health) or absolute http(s) URL (e.g. https://host/healthz); omit to leave unchanged")
	cmd.Flags().StringVar(&options.HealthcheckMethod, "healthcheck-method", "", "healthcheck method: GET or HEAD")
	cmd.Flags().IntVar(&options.HealthcheckStatus, "healthcheck-expected-status", 0, "healthcheck expected HTTP status code")
	cmd.Flags().StringVar(&options.HealthcheckBody, "healthcheck-expected-body", "", "healthcheck expected body substring, or \"*\" to skip body matching")
	cmd.Flags().StringVar(&options.HealthcheckInterval, "healthcheck-interval", "", "healthcheck probe interval (e.g. 30s)")
	cmd.Flags().StringVar(&options.HealthcheckTimeout, "healthcheck-timeout", "", "healthcheck probe timeout, must be less than interval (e.g. 5s)")
	cmd.Flags().IntVar(&options.HealthcheckFailures, "healthcheck-failure-threshold", 0, "consecutive failures before marking unhealthy")
	cmd.Flags().IntVar(&options.HealthcheckSuccesses, "healthcheck-success-threshold", 0, "consecutive successes before marking healthy")
	cmd.Flags().BoolVar(&options.HealthcheckSendAuth, "healthcheck-send-authorization", false, "forward the provider api_key as bearer auth on healthcheck probes")
	cmd.Flags().BoolVar(&options.NoHealthcheck, "no-healthcheck", false, "remove the healthcheck block from the provider")
	cmd.Flags().BoolVar(&options.Enabled, "enabled", false, "provider enabled state (use --enabled=false to disable; default preserves existing)")
	cmd.Flags().Lookup("enabled").NoOptDefVal = "true"
	cmd.Flags().Lookup("forward-user-agent").NoOptDefVal = "true"
	cmd.Flags().BoolVar(&options.NonInteractive, "non-interactive", false, "fail instead of prompting for missing values")
	return cmd
}

func newConfigureAliasCommand() *cobra.Command {
	var deleteBlock bool
	var options aliasOptions
	cmd := &cobra.Command{
		Use:   "alias",
		Short: "Interactively create or update an alias block",
		Long:  "Configure an alias and its optional whole-block reasoning override.\n\n" + encryptedReasoningHelp,
		Example: "aiproxy configure alias\n" +
			"aiproxy configure alias --config /etc/aiproxy/config.hcl --non-interactive --name chat_default --algorithm round_robin --target primary/gpt-4o-mini --target backup/qwen3-32b\n" +
			"aiproxy configure alias --config /etc/aiproxy/config.hcl --non-interactive --name chat_default --algorithm round_robin --providers primary,backup --model gpt-4o-mini\n" +
			"aiproxy configure alias --non-interactive --name chat_default --encrypted-reasoning-passthrough=false\n" +
			"aiproxy configure alias --non-interactive --name chat_default --reset-encrypted-reasoning\n" +
			"aiproxy configure alias --config /etc/aiproxy/config.hcl --delete --name chat_default",
		RunE: func(cmd *cobra.Command, args []string) error {
			options.HasAffinityHeaders = cmd.Flags().Changed("affinity-header")
			options.Reasoning.readPresence(cmd)
			options.ReasoningOnly = reasoningOnlyFlags(cmd)
			prompts := newPromptSession(cmd.InOrStdin(), cmd.OutOrStdout())
			return runConfigureAlias(&prompts, inheritedConfigPath(cmd), deleteBlock, options)
		},
	}
	cmd.Flags().BoolVar(&deleteBlock, "delete", false, "delete an alias block")
	cmd.Flags().StringVar(&options.Name, "name", "", "alias name")
	cmd.Flags().StringVar(&options.Algorithm, "algorithm", "", "alias routing algorithm")
	cmd.Flags().StringArrayVar(&options.Targets, "target", nil, "alias target spec: provider/model")
	cmd.Flags().StringSliceVar(&options.Providers, "providers", nil, "alias shorthand providers (comma-separated or repeatable; requires --model)")
	cmd.Flags().StringVar(&options.Model, "model", "", "alias shorthand model name (requires --providers)")
	cmd.Flags().StringArrayVar(&options.AffinityHeaders, "affinity-header", nil, "session affinity header (repeatable; defaults cover opencode, Claude Code, and Codex session headers)")
	cmd.Flags().BoolVar(&options.NoSessionAffinity, "no-session-affinity", false, "disable session affinity for the alias")
	addEncryptedReasoningFlags(cmd, &options.Reasoning)
	cmd.Flags().BoolVar(&options.NonInteractive, "non-interactive", false, "fail instead of prompting for missing values")
	return cmd
}

func newConfigureProviderHealthCommand() *cobra.Command {
	var deleteBlock bool
	var options providerHealthOptions
	cmd := &cobra.Command{
		Use:   "provider-health",
		Short: "Interactively create or replace the provider_health block",
		Example: "aiproxy configure provider-health\n" +
			"aiproxy configure provider-health --config /etc/aiproxy/config.hcl --non-interactive --redis-url redis://localhost:6379/0 --key-prefix aiproxy:provider-health --cooldown 30s --cache-ttl 30s",
		RunE: func(cmd *cobra.Command, args []string) error {
			prompts := newPromptSession(cmd.InOrStdin(), cmd.OutOrStdout())
			return runConfigureProviderHealth(&prompts, inheritedConfigPath(cmd), deleteBlock, options)
		},
	}
	cmd.Flags().BoolVar(&deleteBlock, "delete", false, "delete the provider_health block")
	cmd.Flags().StringVar(&options.RedisURL, "redis-url", "", "provider_health.redis_url")
	cmd.Flags().StringVar(&options.KeyPrefix, "key-prefix", "", "provider_health.key_prefix")
	cmd.Flags().StringVar(&options.Cooldown, "cooldown", "", "provider_health.cooldown")
	cmd.Flags().StringVar(&options.CacheTTL, "cache-ttl", "", "provider_health.cache_ttl")
	cmd.Flags().BoolVar(&options.NonInteractive, "non-interactive", false, "fail instead of prompting for missing values")
	return cmd
}

func newConfigureLoggingCommand() *cobra.Command {
	var deleteBlock bool
	var options loggingOptions
	cmd := &cobra.Command{
		Use:   "logging",
		Short: "Interactively create or replace the logging block",
		Example: "aiproxy configure logging\n" +
			"aiproxy configure logging --config /etc/aiproxy/config.hcl --non-interactive --level warn --access-log=false",
		RunE: func(cmd *cobra.Command, args []string) error {
			options.HasAccessLog = cmd.Flags().Changed("access-log")
			prompts := newPromptSession(cmd.InOrStdin(), cmd.OutOrStdout())
			return runConfigureLogging(&prompts, inheritedConfigPath(cmd), deleteBlock, options)
		},
	}
	cmd.Flags().BoolVar(&deleteBlock, "delete", false, "delete the logging block")
	cmd.Flags().StringVar(&options.Level, "level", "", "logging.level")
	cmd.Flags().BoolVar(&options.AccessLog, "access-log", false, "logging.access_log")
	cmd.Flags().Lookup("access-log").NoOptDefVal = "true"
	cmd.Flags().BoolVar(&options.NonInteractive, "non-interactive", false, "fail instead of prompting for missing values")
	return cmd
}

func runConfigureListener(prompts *promptSession, configPath string, deleteBlock bool, options listenerOptions) error {
	var err error
	configPath, err = resolveConfigPath(prompts, configPath)
	if err != nil {
		return err
	}
	doc, err := loadConfigDocument(configPath)
	if err != nil {
		return err
	}
	if deleteBlock {
		updated, removed, err := removeBlock(doc.source, func(block topLevelBlock) bool { return block.Type == "listener" })
		if err != nil {
			return err
		}
		if !removed {
			return fmt.Errorf("listener block not found in %s", configPath)
		}
		if err := prompts.confirmWrite("Delete listener block", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete listener block"}, "")); err != nil {
			return err
		}
		if err := writeConfigFile(configPath, updated); err != nil {
			return err
		}
		_, _ = fmt.Fprintf(prompts.out, "deleted listener block from %s\n", configPath)
		return nil
	}
	if hasBlockType(doc.blocks, "listener") && !options.NonInteractive {
		action, err := prompts.askChoice("Listener action", []string{"replace", "delete"}, "replace")
		if err != nil {
			return err
		}
		if action == "delete" {
			updated, _, err := removeBlock(doc.source, func(block topLevelBlock) bool { return block.Type == "listener" })
			if err != nil {
				return err
			}
			if err := prompts.confirmWrite("Delete listener block", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete listener block"}, "")); err != nil {
				return err
			}
			if err := writeConfigFile(configPath, updated); err != nil {
				return err
			}
			_, _ = fmt.Fprintf(prompts.out, "deleted listener block from %s\n", configPath)
			return nil
		}
	}

	input, err := promptListenerInput(prompts, existingListenerInput(doc.blocks), options)
	if err != nil {
		return err
	}

	updated, err := upsertBlock(doc.source, renderListenerBlock(input), func(block topLevelBlock) bool {
		return block.Type == "listener"
	})
	if err != nil {
		return err
	}
	if err := prompts.confirmWrite("Review listener changes", buildReviewSummary([]string{"Config path: " + configPath, "Action: update listener block"}, renderListenerBlock(input))); err != nil {
		return err
	}

	if err := writeConfigFile(configPath, updated); err != nil {
		return err
	}
	_, _ = fmt.Fprintf(prompts.out, "updated listener block in %s\n", configPath)
	return nil
}

func runConfigureUpstream(prompts *promptSession, configPath string, options upstreamOptions) error {
	reasoningEdit, err := options.Reasoning.edit()
	if err != nil {
		return err
	}
	configPath, err = resolveConfigPath(prompts, configPath)
	if err != nil {
		return err
	}
	doc, err := loadConfigDocument(configPath)
	if err != nil {
		return err
	}
	if options.UpstreamHeaderTimeout == "" && !options.HasUserAgent && !options.HasForwardUserAgent && !options.HasForwardHeaders &&
		(options.NonInteractive || options.Reasoning.hasEdits()) {
		updated, err := configedit.UpdateEncryptedReasoning(doc.source, configedit.EncryptedReasoningScope{}, reasoningEdit)
		if err != nil {
			return err
		}
		return writeReasoningOnlyConfig(prompts, configPath, doc.source, updated, "upstream settings")
	}
	existingReasoning, err := configedit.ReadEncryptedReasoning(doc.source, configedit.EncryptedReasoningScope{})
	if err != nil {
		return err
	}
	writeTimeout := options.UpstreamHeaderTimeout != ""
	timeout := options.UpstreamHeaderTimeout
	if timeout == "" {
		current, err := configedit.TopLevelStringAttribute(doc.source, "upstream_header_timeout")
		if err != nil {
			return err
		}
		timeout = current
	}
	userAgent := ""
	if options.HasUserAgent {
		userAgent = options.UserAgent
	} else {
		current, err := configedit.TopLevelStringAttribute(doc.source, "user_agent")
		if err != nil {
			return err
		}
		userAgent = current
	}
	writeUserAgent := options.HasUserAgent
	forwardUserAgent := false
	if options.HasForwardUserAgent {
		forwardUserAgent = options.ForwardUserAgent
	} else {
		current, err := configedit.TopLevelStringAttribute(doc.source, "forward_user_agent")
		if err != nil {
			return err
		}
		forwardUserAgent = current == "true"
	}
	writeForwardUserAgent := options.HasForwardUserAgent
	var forwardHeaders []string
	if options.HasForwardHeaders {
		forwardHeaders = parseForwardHeadersCSV(options.ForwardHeaders)
	} else {
		current, err := configedit.TopLevelStringListAttribute(doc.source, "forward_headers")
		if err != nil {
			return err
		}
		forwardHeaders = current
	}
	writeForwardHeaders := options.HasForwardHeaders
	if options.NonInteractive {
		if writeTimeout {
			if err := validateOptionalPositiveDuration(timeout); err != nil {
				return fmt.Errorf("invalid upstream-header-timeout: %w", err)
			}
		}
		if options.HasUserAgent && userAgent != "" && validateOptionalUserAgent(userAgent) != nil {
			return fmt.Errorf("invalid user-agent: must be 1-256 printable ASCII characters without newlines")
		}
		if options.HasForwardHeaders {
			if err := config.ValidateForwardHeaders(forwardHeaders, "forward_headers"); err != nil {
				return fmt.Errorf("invalid forward-headers: %w", err)
			}
		}
	} else {
		previousTimeout := timeout
		timeout, err = prompts.askValidated("Root upstream header timeout", timeout, validateOptionalPositiveDuration)
		if err != nil {
			return err
		}
		writeTimeout = writeTimeout || timeout != previousTimeout
		if !options.HasUserAgent {
			userAgent, err = prompts.ask("Root user agent override", userAgent)
			if err != nil {
				return err
			}
			writeUserAgent = true
		}
		if !options.HasForwardUserAgent {
			forwardUserAgent, err = prompts.askYesNo("Forward inbound User-Agent by default", forwardUserAgent)
			if err != nil {
				return err
			}
			writeForwardUserAgent = true
		}
		if !options.HasForwardHeaders {
			forwardHeadersRaw, err := prompts.askValidated("Forward headers by default (comma-separated)", strings.Join(forwardHeaders, ", "), validateForwardHeadersCSV)
			if err != nil {
				return err
			}
			forwardHeaders = parseForwardHeadersCSV(forwardHeadersRaw)
			writeForwardHeaders = true
		}
	}
	updated := doc.source
	actions := []string{"Config path: " + configPath, "Action: update root upstream settings (provider overrides preserved)"}
	preview := ""
	if writeTimeout {
		if timeout == "" {
			updated, err = configedit.RemoveTopLevelAttribute(updated, "upstream_header_timeout")
		} else {
			updated, err = configedit.UpsertTopLevelStringAttribute(updated, "upstream_header_timeout", timeout)
			preview += "upstream_header_timeout = " + strconv.Quote(timeout) + "\n"
		}
		if err != nil {
			return err
		}
	}
	if writeUserAgent {
		if userAgent == "" {
			updated, err = configedit.RemoveTopLevelAttribute(updated, "user_agent")
			if err != nil {
				return err
			}
			actions = append(actions, "Action: remove root user_agent default")
		} else {
			updated, err = configedit.UpsertTopLevelStringAttribute(updated, "user_agent", userAgent)
			if err != nil {
				return err
			}
			preview += "user_agent = " + strconv.Quote(userAgent) + "\n"
			actions = append(actions, "Action: update root user_agent default (provider overrides preserved)")
		}
	}
	if writeForwardUserAgent {
		updated, err = configedit.UpsertTopLevelBoolAttribute(updated, "forward_user_agent", forwardUserAgent)
		if err != nil {
			return err
		}
		preview += "forward_user_agent = " + strconv.FormatBool(forwardUserAgent) + "\n"
		actions = append(actions, "Action: update root forward_user_agent default (provider overrides preserved)")
	}
	if writeForwardHeaders {
		if len(forwardHeaders) == 0 {
			updated, err = configedit.RemoveTopLevelAttribute(updated, "forward_headers")
			if err != nil {
				return err
			}
			actions = append(actions, "Action: remove root forward_headers default")
		} else {
			updated, err = configedit.UpsertTopLevelStringListAttribute(updated, "forward_headers", forwardHeaders)
			if err != nil {
				return err
			}
			preview += "forward_headers = " + configedit.RenderQuotedList(forwardHeaders) + "\n"
			actions = append(actions, "Action: update root forward_headers default (provider lists merge with root)")
		}
	}
	reasoningEdit, err = promptEncryptedReasoningEdit(prompts, "Root", existingReasoning, options.Reasoning, options.NonInteractive)
	if err != nil {
		return err
	}
	updated, err = configedit.UpdateEncryptedReasoning(updated, configedit.EncryptedReasoningScope{}, reasoningEdit)
	if err != nil {
		return err
	}
	policy, err := configedit.ReadEncryptedReasoning(updated, configedit.EncryptedReasoningScope{})
	if err != nil {
		return err
	}
	preview += configedit.RenderEncryptedReasoningBlock(policy)
	if err := prompts.confirmWrite("Review upstream changes", buildReviewSummary(actions, preview)); err != nil {
		return err
	}
	if err := writeConfigFile(configPath, updated); err != nil {
		return err
	}
	_, _ = fmt.Fprintf(prompts.out, "updated upstream settings in %s\n", configPath)
	return nil
}

func runConfigureAuth(prompts *promptSession, configPath string, deleteBlock bool, options authOptions) error {
	var err error
	configPath, err = resolveConfigPath(prompts, configPath)
	if err != nil {
		return err
	}
	doc, err := loadConfigDocument(configPath)
	if err != nil {
		return err
	}
	if deleteBlock {
		updated, removed, err := removeBlock(doc.source, func(block topLevelBlock) bool { return block.Type == "auth" })
		if err != nil {
			return err
		}
		if !removed {
			return fmt.Errorf("auth block not found in %s", configPath)
		}
		if err := prompts.confirmWrite("Delete auth block", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete auth block"}, "")); err != nil {
			return err
		}
		if err := writeConfigFile(configPath, updated); err != nil {
			return err
		}
		_, _ = fmt.Fprintf(prompts.out, "deleted auth block from %s\n", configPath)
		return nil
	}
	if hasBlockType(doc.blocks, "auth") && !options.NonInteractive {
		action, err := prompts.askChoice("Auth action", []string{"replace", "delete"}, "replace")
		if err != nil {
			return err
		}
		if action == "delete" {
			updated, _, err := removeBlock(doc.source, func(block topLevelBlock) bool { return block.Type == "auth" })
			if err != nil {
				return err
			}
			if err := prompts.confirmWrite("Delete auth block", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete auth block"}, "")); err != nil {
				return err
			}
			if err := writeConfigFile(configPath, updated); err != nil {
				return err
			}
			_, _ = fmt.Fprintf(prompts.out, "deleted auth block from %s\n", configPath)
			return nil
		}
	}

	existing := existingAuthInput(doc.blocks)
	if existing == nil && hasBlockType(doc.blocks, "auth") {
		return fmt.Errorf("cannot preserve the existing auth block; edit the static config file")
	}
	input, err := promptAuthInput(prompts, doc.blocks, existing, options)
	if err != nil {
		return err
	}
	if err := preserveAuthModelPassthroughGrants(existing, &input); err != nil {
		return err
	}

	updated, err := upsertBlock(doc.source, renderAuthBlock(input), func(block topLevelBlock) bool {
		return block.Type == "auth"
	})
	if err != nil {
		return err
	}
	if err := prompts.confirmWrite("Review auth changes", buildReviewSummary([]string{"Config path: " + configPath, "Action: update auth block"}, renderAuthBlock(input))); err != nil {
		return err
	}

	if err := writeConfigFile(configPath, updated); err != nil {
		return err
	}
	_, _ = fmt.Fprintf(prompts.out, "updated auth block in %s\n", configPath)
	return nil
}

func runConfigureProvider(prompts *promptSession, configPath string, deleteBlock bool, options providerOptions) error {
	if _, err := options.Reasoning.edit(); err != nil {
		return err
	}
	if _, err := options.ModelReasoning.edits(); err != nil {
		return err
	}
	if deleteBlock && (options.Reasoning.hasEdits() || options.ModelReasoning.hasEdits()) {
		return fmt.Errorf("--delete cannot be combined with reasoning policy edits")
	}
	var err error
	configPath, err = resolveConfigPath(prompts, configPath)
	if err != nil {
		return err
	}
	doc, err := loadConfigDocument(configPath)
	if err != nil {
		return err
	}
	options.ConfigFilename = configPath
	if !deleteBlock && options.ReasoningOnly && (options.NonInteractive || options.Reasoning.hasEdits() || options.ModelReasoning.hasEdits()) {
		if existing := existingProviderInput(doc.blocks, options.Name); existing != nil {
			if err := config.ValidateDeferredConfig([]byte(doc.source), configPath); err != nil {
				return err
			}
			updated, err := updateProviderReasoningSource(doc.source, *existing, options)
			if err != nil {
				return err
			}
			return writeReasoningOnlyConfig(prompts, configPath, doc.source, updated, "provider "+strconv.Quote(existing.Name))
		}
	}
	providerNames := providerBlockNames(doc.blocks)
	selectedName := options.Name
	if deleteBlock {
		name, err := selectNamedBlock(prompts, "Provider to delete", providerNames, selectedName)
		if err != nil {
			return err
		}
		updated, removed, err := removeBlock(doc.source, func(block topLevelBlock) bool {
			return block.Type == "provider" && len(block.Labels) >= 2 && block.Labels[1] == name
		})
		if err != nil {
			return err
		}
		if !removed {
			return fmt.Errorf("provider %q not found in %s", name, configPath)
		}
		if err := prompts.confirmWrite("Delete provider", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete provider " + name}, "")); err != nil {
			return err
		}
		if err := writeConfigFile(configPath, updated); err != nil {
			return err
		}
		_, _ = fmt.Fprintf(prompts.out, "deleted provider %q from %s\n", name, configPath)
		return nil
	}

	defaultAction := actionFromExistingName(selectedName, providerNames)
	action := defaultAction
	if len(providerNames) > 0 {
		if !options.NonInteractive {
			action, err = prompts.askChoice("Provider action", []string{"create", "update", "delete"}, defaultAction)
			if err != nil {
				return err
			}
		}
	}

	nameForAction := selectedName
	if action == "update" || action == "delete" {
		if options.NonInteractive && nameForAction == "" {
			return fmt.Errorf("provider update/delete requires --name in non-interactive mode")
		}
		nameForAction, err = selectNamedBlock(prompts, strings.Title(action)+" provider", providerNames, nameForAction)
		if err != nil {
			return err
		}
	}
	if action == "delete" {
		updated, removed, err := removeBlock(doc.source, func(block topLevelBlock) bool {
			return block.Type == "provider" && len(block.Labels) >= 2 && block.Labels[1] == nameForAction
		})
		if err != nil {
			return err
		}
		if !removed {
			return fmt.Errorf("provider %q not found in %s", nameForAction, configPath)
		}
		if err := prompts.confirmWrite("Delete provider", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete provider " + nameForAction}, "")); err != nil {
			return err
		}
		if err := writeConfigFile(configPath, updated); err != nil {
			return err
		}
		_, _ = fmt.Fprintf(prompts.out, "deleted provider %q from %s\n", nameForAction, configPath)
		return nil
	}

	options.BaseProviderNames, options.BaseProviderTypes = eligibleBaseProviders(doc.blocks)
	options.ConfigFilename = configPath
	if err := config.ValidateUpstreamHeaderDeclarations([]byte(doc.source), configPath); err != nil {
		return err
	}
	if err := config.ValidateDeferredConfig([]byte(doc.source), configPath); err != nil {
		return err
	}
	var existing *providerInput
	if action == "update" {
		existing = existingProviderInput(doc.blocks, nameForAction)
		if existing == nil {
			return fmt.Errorf("cannot preserve the existing provider %q; edit the static config file", nameForAction)
		}
	}
	input, secretsUpdate, err := promptProviderInput(prompts, existing, options)
	if err != nil {
		return err
	}
	if existing != nil {
		input.ModelPassthroughBlocks = existing.ModelPassthroughBlocks
		input.UpstreamHeadersExpr = existing.UpstreamHeadersExpr
	} else if containsName(providerNames, input.Name) {
		return fmt.Errorf("provider %q already exists; use update to preserve its declarations", input.Name)
	}
	if err := validateProviderExtendsInput(doc.blocks, input); err != nil {
		return err
	}
	if err := configureProviderReasoningInput(prompts, doc.source, &input, options); err != nil {
		return err
	}

	updated, err := upsertBlock(doc.source, renderProviderBlock(input), func(block topLevelBlock) bool {
		return block.Type == "provider" && len(block.Labels) >= 2 && block.Labels[1] == targetProviderName(action, nameForAction, input.Name)
	})
	if err != nil {
		return err
	}
	reviewLines := []string{"Config path: " + configPath, "Action: " + action + " provider " + input.Name}
	if err := config.ValidateProviderTLSProfiles([]byte(updated), configPath); err != nil {
		return err
	}
	if secretsUpdate.path != "" {
		reviewLines = append(reviewLines, "Secrets update: "+secretsUpdate.path+" key "+secretsUpdate.key)
	}
	if err := prompts.confirmWrite("Review provider changes", buildReviewSummary(reviewLines, configedit.RenderProviderPreview(input, defaultSecretsPath()))); err != nil {
		return err
	}

	if err := writeProviderFiles(configPath, updated, secretsUpdate); err != nil {
		return err
	}
	_, _ = fmt.Fprintf(prompts.out, "updated provider %q in %s\n", input.Name, configPath)
	if secretsUpdate.path != "" {
		_, _ = fmt.Fprintf(prompts.out, "updated secrets key %q in %s\n", secretsUpdate.key, secretsUpdate.path)
	}
	return nil
}

func runConfigureAlias(prompts *promptSession, configPath string, deleteBlock bool, options aliasOptions) error {
	reasoningEdit, err := options.Reasoning.edit()
	if err != nil {
		return err
	}
	if deleteBlock && options.Reasoning.hasEdits() {
		return fmt.Errorf("--delete cannot be combined with reasoning policy edits")
	}
	configPath, err = resolveConfigPath(prompts, configPath)
	if err != nil {
		return err
	}
	doc, err := loadConfigDocument(configPath)
	if err != nil {
		return err
	}
	if !deleteBlock && options.ReasoningOnly && (options.NonInteractive || options.Reasoning.hasEdits()) {
		if existing := existingAliasInput(doc.blocks, options.Name); existing != nil {
			if err := config.ValidateDeferredConfig([]byte(doc.source), configPath); err != nil {
				return err
			}
			updated, err := configedit.UpdateEncryptedReasoning(doc.source, configedit.EncryptedReasoningScope{Alias: existing.Name}, reasoningEdit)
			if err != nil {
				return err
			}
			return writeReasoningOnlyConfig(prompts, configPath, doc.source, updated, "alias "+strconv.Quote(existing.Name))
		}
	}
	aliasNames := aliasBlockNames(doc.blocks)
	selectedName := options.Name
	if deleteBlock {
		name, err := selectNamedBlock(prompts, "Alias to delete", aliasNames, selectedName)
		if err != nil {
			return err
		}
		updated, removed, err := removeBlock(doc.source, func(block topLevelBlock) bool {
			return block.Type == "alias" && len(block.Labels) >= 1 && block.Labels[0] == name
		})
		if err != nil {
			return err
		}
		if !removed {
			return fmt.Errorf("alias %q not found in %s", name, configPath)
		}
		if err := prompts.confirmWrite("Delete alias", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete alias " + name}, "")); err != nil {
			return err
		}
		if err := writeConfigFile(configPath, updated); err != nil {
			return err
		}
		_, _ = fmt.Fprintf(prompts.out, "deleted alias %q from %s\n", name, configPath)
		return nil
	}

	defaultAction := actionFromExistingName(selectedName, aliasNames)
	action := defaultAction
	if len(aliasNames) > 0 {
		if !options.NonInteractive {
			action, err = prompts.askChoice("Alias action", []string{"create", "update", "delete"}, defaultAction)
			if err != nil {
				return err
			}
		}
	}

	nameForAction := selectedName
	if action == "update" || action == "delete" {
		if options.NonInteractive && nameForAction == "" {
			return fmt.Errorf("alias update/delete requires --name in non-interactive mode")
		}
		nameForAction, err = selectNamedBlock(prompts, strings.Title(action)+" alias", aliasNames, nameForAction)
		if err != nil {
			return err
		}
	}
	if action == "delete" {
		updated, removed, err := removeBlock(doc.source, func(block topLevelBlock) bool {
			return block.Type == "alias" && len(block.Labels) >= 1 && block.Labels[0] == nameForAction
		})
		if err != nil {
			return err
		}
		if !removed {
			return fmt.Errorf("alias %q not found in %s", nameForAction, configPath)
		}
		if err := prompts.confirmWrite("Delete alias", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete alias " + nameForAction}, "")); err != nil {
			return err
		}
		if err := writeConfigFile(configPath, updated); err != nil {
			return err
		}
		_, _ = fmt.Fprintf(prompts.out, "deleted alias %q from %s\n", nameForAction, configPath)
		return nil
	}

	if err := config.ValidateUpstreamHeaderDeclarations([]byte(doc.source), configPath); err != nil {
		return err
	}
	if err := config.ValidateDeferredConfig([]byte(doc.source), configPath); err != nil {
		return err
	}
	existing := existingAliasInput(doc.blocks, nameForAction)
	input, err := promptAliasInput(prompts, doc.blocks, existing, options)
	if err != nil {
		return err
	}
	if existing != nil {
		input.UpstreamHeadersExpr = existing.UpstreamHeadersExpr
	}

	updated, err := upsertBlock(doc.source, renderAliasBlock(input), func(block topLevelBlock) bool {
		return block.Type == "alias" && len(block.Labels) >= 1 && block.Labels[0] == targetAliasName(action, nameForAction, input.Name)
	})
	if err != nil {
		return err
	}
	if err := prompts.confirmWrite("Review alias changes", buildReviewSummary([]string{"Config path: " + configPath, "Action: " + action + " alias " + input.Name}, configedit.RenderAliasPreview(input))); err != nil {
		return err
	}

	if err := writeConfigFile(configPath, updated); err != nil {
		return err
	}
	_, _ = fmt.Fprintf(prompts.out, "updated alias %q in %s\n", input.Name, configPath)
	return nil
}

func runConfigureProviderHealth(prompts *promptSession, configPath string, deleteBlock bool, options providerHealthOptions) error {
	var err error
	configPath, err = resolveConfigPath(prompts, configPath)
	if err != nil {
		return err
	}
	doc, err := loadConfigDocument(configPath)
	if err != nil {
		return err
	}
	if deleteBlock {
		updated, removed, err := removeBlock(doc.source, func(block topLevelBlock) bool { return block.Type == "provider_health" })
		if err != nil {
			return err
		}
		if !removed {
			return fmt.Errorf("provider_health block not found in %s", configPath)
		}
		if err := prompts.confirmWrite("Delete provider_health block", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete provider_health block"}, "")); err != nil {
			return err
		}
		if err := writeConfigFile(configPath, updated); err != nil {
			return err
		}
		_, _ = fmt.Fprintf(prompts.out, "deleted provider_health block from %s\n", configPath)
		return nil
	}
	if hasBlockType(doc.blocks, "provider_health") && !options.NonInteractive {
		action, err := prompts.askChoice("Provider health action", []string{"replace", "delete"}, "replace")
		if err != nil {
			return err
		}
		if action == "delete" {
			updated, _, err := removeBlock(doc.source, func(block topLevelBlock) bool { return block.Type == "provider_health" })
			if err != nil {
				return err
			}
			if err := prompts.confirmWrite("Delete provider_health block", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete provider_health block"}, "")); err != nil {
				return err
			}
			if err := writeConfigFile(configPath, updated); err != nil {
				return err
			}
			_, _ = fmt.Fprintf(prompts.out, "deleted provider_health block from %s\n", configPath)
			return nil
		}
	}

	input, err := promptProviderHealthInput(prompts, existingProviderHealthInput(doc.blocks), options)
	if err != nil {
		return err
	}

	updated, err := upsertBlock(doc.source, renderProviderHealthBlock(input), func(block topLevelBlock) bool {
		return block.Type == "provider_health"
	})
	if err != nil {
		return err
	}
	if err := prompts.confirmWrite("Review provider_health changes", buildReviewSummary([]string{"Config path: " + configPath, "Action: update provider_health block"}, renderProviderHealthBlock(input))); err != nil {
		return err
	}

	if err := writeConfigFile(configPath, updated); err != nil {
		return err
	}
	_, _ = fmt.Fprintf(prompts.out, "updated provider_health block in %s\n", configPath)
	return nil
}

func runConfigureLogging(prompts *promptSession, configPath string, deleteBlock bool, options loggingOptions) error {
	var err error
	configPath, err = resolveConfigPath(prompts, configPath)
	if err != nil {
		return err
	}
	doc, err := loadConfigDocument(configPath)
	if err != nil {
		return err
	}
	if deleteBlock {
		updated, removed, err := removeBlock(doc.source, func(block topLevelBlock) bool { return block.Type == "logging" })
		if err != nil {
			return err
		}
		if !removed {
			return fmt.Errorf("logging block not found in %s", configPath)
		}
		if err := prompts.confirmWrite("Delete logging block", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete logging block"}, "")); err != nil {
			return err
		}
		if err := writeConfigFile(configPath, updated); err != nil {
			return err
		}
		_, _ = fmt.Fprintf(prompts.out, "deleted logging block from %s\n", configPath)
		return nil
	}
	if hasBlockType(doc.blocks, "logging") && !options.NonInteractive {
		action, err := prompts.askChoice("Logging action", []string{"replace", "delete"}, "replace")
		if err != nil {
			return err
		}
		if action == "delete" {
			updated, _, err := removeBlock(doc.source, func(block topLevelBlock) bool { return block.Type == "logging" })
			if err != nil {
				return err
			}
			if err := prompts.confirmWrite("Delete logging block", buildReviewSummary([]string{"Config path: " + configPath, "Action: delete logging block"}, "")); err != nil {
				return err
			}
			if err := writeConfigFile(configPath, updated); err != nil {
				return err
			}
			_, _ = fmt.Fprintf(prompts.out, "deleted logging block from %s\n", configPath)
			return nil
		}
	}

	input, err := promptLoggingInput(prompts, existingLoggingInput(doc.blocks), options)
	if err != nil {
		return err
	}

	updated, err := upsertBlock(doc.source, renderLoggingBlock(input), func(block topLevelBlock) bool {
		return block.Type == "logging"
	})
	if err != nil {
		return err
	}
	if err := prompts.confirmWrite("Review logging changes", buildReviewSummary([]string{"Config path: " + configPath, "Action: update logging block"}, renderLoggingBlock(input))); err != nil {
		return err
	}

	if err := writeConfigFile(configPath, updated); err != nil {
		return err
	}
	_, _ = fmt.Fprintf(prompts.out, "updated logging block in %s\n", configPath)
	return nil
}

type configDocument struct {
	source string
	blocks []topLevelBlock
}

func inheritedConfigPath(cmd *cobra.Command) string {
	path, err := cmd.Flags().GetString("config")
	if err != nil {
		return ""
	}
	return path
}

func resolveConfigPath(prompts *promptSession, configured string) (string, error) {
	if configured != "" {
		return configured, nil
	}
	return prompts.askRequired("Config path", defaultConfigPath())
}

func loadConfigDocument(path string) (*configDocument, error) {
	source, blocks, err := configedit.LoadDocument(path)
	if err != nil {
		return nil, err
	}
	return &configDocument{source: source, blocks: blocks}, nil
}

func hasBlockType(blocks []topLevelBlock, blockType string) bool {
	return configedit.HasBlockType(blocks, blockType)
}

func findBlock(blocks []topLevelBlock, match func(topLevelBlock) bool) *topLevelBlock {
	return configedit.FindBlock(blocks, match)
}

func selectNamedBlock(prompts *promptSession, label string, names []string, selectedName string) (string, error) {
	if len(names) == 0 {
		return "", fmt.Errorf("%s: no existing blocks found", label)
	}
	if selectedName != "" {
		for _, name := range names {
			if name == selectedName {
				return selectedName, nil
			}
		}
		return "", fmt.Errorf("%s %q not found", strings.ToLower(label), selectedName)
	}
	return prompts.askChoice(label, names, names[0])
}

func actionFromExistingName(name string, existing []string) string {
	if name != "" && containsName(existing, name) {
		return "update"
	}
	return "create"
}

func containsName(names []string, want string) bool {
	for _, name := range names {
		if name == want {
			return true
		}
	}
	return false
}

func hasAuthClientOptions(options authOptions) bool {
	return len(options.Clients) > 0 || len(options.ClientTokens) > 0 || len(options.ClientTokenEnvs) > 0 || len(options.ClientTenants) > 0 || len(options.ClientAllowedModels) > 0
}

func buildAuthClientsFromOptions(options authOptions) ([]authClientInput, error) {
	ordered := append([]string(nil), options.Clients...)
	seen := make(map[string]bool)
	for _, name := range ordered {
		seen[name] = true
	}
	tokens, err := parseNamedValueSpecs(options.ClientTokens)
	if err != nil {
		return nil, err
	}
	tokenEnvs, err := parseNamedValueSpecs(options.ClientTokenEnvs)
	if err != nil {
		return nil, err
	}
	tenants, err := parseNamedValueSpecs(options.ClientTenants)
	if err != nil {
		return nil, err
	}
	allowedModels, err := parseNamedCSVSpecs(options.ClientAllowedModels)
	if err != nil {
		return nil, err
	}
	for name := range tokens {
		if !seen[name] {
			ordered = append(ordered, name)
			seen[name] = true
		}
	}
	for name := range tokenEnvs {
		if !seen[name] {
			ordered = append(ordered, name)
			seen[name] = true
		}
		if _, ok := tokens[name]; ok {
			return nil, fmt.Errorf("client %q has both --client-token and --client-token-env", name)
		}
	}
	for name := range tenants {
		if !seen[name] {
			ordered = append(ordered, name)
			seen[name] = true
		}
	}
	for name := range allowedModels {
		if !seen[name] {
			ordered = append(ordered, name)
			seen[name] = true
		}
	}
	clients := make([]authClientInput, 0, len(ordered))
	for _, name := range ordered {
		client := authClientInput{Name: name, Tenant: tenants[name], AllowedModels: allowedModels[name]}
		if token, ok := tokens[name]; ok {
			client.Token = token
		}
		if envName, ok := tokenEnvs[name]; ok {
			client.Token = fmt.Sprintf(`env("%s")`, envName)
		}
		clients = append(clients, client)
	}
	return clients, nil
}

func applyProviderCredentialOptions(input *providerInput, options providerOptions) error {
	if isGitHubCopilotProviderType(input.ProviderType) {
		if options.APIKey != "" || options.APIKeyEnv != "" || options.SecretsKey != "" {
			return fmt.Errorf("github-copilot providers use --credential/--credential-path referencing a saved login (run `aiproxy login github-copilot` first), not API key flags")
		}
		hasCredentialFlag := options.Credential != "" || options.CredentialPath != "" || options.SecretsPath != ""
		if !hasCredentialFlag {
			return nil
		}
		if options.CredentialPath != "" && options.SecretsPath != "" && options.CredentialPath != options.SecretsPath {
			return fmt.Errorf("provider flags may set only one credential source")
		}
		name := options.Credential
		if name == "" {
			name = input.Credential.CopilotName
		}
		if name == "" && input.Name != "" {
			name = input.Name
		}
		if err := validateCopilotCredentialName(name); err != nil {
			return err
		}
		path := options.CredentialPath
		if path == "" {
			path = options.SecretsPath
		}
		if path == "" {
			path = input.Credential.CopilotPath
		}
		if path == "" {
			path = defaultSecretsPath()
		}
		input.Credential = providerCredentialInput{Mode: "credential_ref", CopilotPath: path, CopilotName: name}
		return nil
	}
	if options.Credential != "" || options.CredentialPath != "" {
		return fmt.Errorf("--credential/--credential-path is only supported by github-copilot providers")
	}
	credentialModes := 0
	useSecrets := options.SecretsKey != "" || options.SecretsPath != "" // pragma: allowlist secret
	if options.APIKey != "" && !useSecrets {
		credentialModes++
	}
	if options.APIKeyEnv != "" {
		credentialModes++
	}
	if useSecrets {
		credentialModes++
	}
	if credentialModes > 1 {
		return fmt.Errorf("provider flags may set only one credential source")
	}
	if useSecrets {
		input.Credential.Mode = "secrets_file"
		if options.SecretsPath != "" {
			input.Credential.SecretsPath = options.SecretsPath // pragma: allowlist secret
		}
		if input.Credential.SecretsPath == "" {
			input.Credential.SecretsPath = defaultSecretsPath()
		}
		if options.SecretsKey != "" {
			input.Credential.SecretsKey = options.SecretsKey // pragma: allowlist secret
		}
		if input.Credential.SecretsKey == "" && input.Name != "" {
			input.Credential.SecretsKey = input.Name // pragma: allowlist secret
		}
		input.Credential.APIKeyValue = ""
		return nil
	}
	if options.APIKeyEnv != "" {
		input.Credential = providerCredentialInput{Mode: "env_expression", APIKeyValue: fmt.Sprintf(`env("%s")`, options.APIKeyEnv)}
		return nil
	}
	if options.APIKey != "" {
		input.Credential = providerCredentialInput{Mode: "inline", APIKeyValue: options.APIKey}
	}
	return nil
}

func validateCopilotCredentialName(name string) error {
	if strings.TrimSpace(name) == "" {
		return fmt.Errorf("github-copilot credential name is required (use --credential <name> from `aiproxy login github-copilot`)")
	}
	if !config.IsLowercaseName(strings.TrimSpace(name)) {
		return fmt.Errorf("credential name must start with [a-z0-9]; remaining chars must be [a-z0-9._-]; no spaces or '/'")
	}
	return nil
}

func providerSecretsUpdate(input providerInput, options providerOptions) secretsUpdate {
	if input.Credential.Mode != "secrets_file" || options.APIKey == "" {
		return secretsUpdate{}
	}
	return secretsUpdate{path: input.Credential.SecretsPath, key: input.Credential.SecretsKey, value: options.APIKey}
}

func hasProviderHealthcheckOptions(options providerOptions) bool {
	return options.HealthcheckPath != "" || options.HealthcheckMethod != "" || options.HasHealthcheckStatus ||
		options.HealthcheckBody != "" || options.HealthcheckInterval != "" || options.HealthcheckTimeout != "" ||
		options.HasHealthcheckFailures || options.HasHealthcheckSuccesses || options.HasHealthcheckSendAuth || options.NoHealthcheck
}

func applyProviderHealthcheckOptions(input *providerInput, options providerOptions) error {
	if options.NoHealthcheck && hasProviderHealthcheckOptionsExceptNo(options) {
		return fmt.Errorf("--no-healthcheck cannot be combined with other healthcheck flags")
	}
	if options.NoHealthcheck {
		input.Healthcheck = nil
		return nil
	}
	if !hasProviderHealthcheckOptions(options) {
		return nil
	}
	if isGitHubCopilotProviderType(input.ProviderType) {
		return fmt.Errorf("healthcheck is not supported by github-copilot providers")
	}
	hc := input.Healthcheck
	if hc == nil {
		hc = &providerHealthcheckInput{}
	} else {
		clone := *hc
		hc = &clone
	}
	if options.HealthcheckPath != "" {
		hc.Path = options.HealthcheckPath
	}
	if options.HealthcheckMethod != "" {
		hc.Method = options.HealthcheckMethod
	}
	if options.HasHealthcheckStatus {
		hc.ExpectedStatus = strconv.Itoa(options.HealthcheckStatus)
	}
	if options.HealthcheckBody != "" {
		hc.ExpectedBody = options.HealthcheckBody
	}
	if options.HealthcheckInterval != "" {
		hc.Interval = options.HealthcheckInterval
	}
	if options.HealthcheckTimeout != "" {
		hc.Timeout = options.HealthcheckTimeout
	}
	if options.HasHealthcheckFailures {
		hc.FailureThreshold = strconv.Itoa(options.HealthcheckFailures)
	}
	if options.HasHealthcheckSuccesses {
		hc.SuccessThreshold = strconv.Itoa(options.HealthcheckSuccesses)
	}
	if options.HasHealthcheckSendAuth {
		value := options.HealthcheckSendAuth
		hc.SendAuthorization = &value
	}
	input.Healthcheck = hc
	return nil
}

func hasProviderHealthcheckOptionsExceptNo(options providerOptions) bool {
	return options.HealthcheckPath != "" || options.HealthcheckMethod != "" || options.HasHealthcheckStatus ||
		options.HealthcheckBody != "" || options.HealthcheckInterval != "" || options.HealthcheckTimeout != "" ||
		options.HasHealthcheckFailures || options.HasHealthcheckSuccesses || options.HasHealthcheckSendAuth
}

func preservedProviderHealthcheck(hc *providerHealthcheckInput, extends, providerType string) *providerHealthcheckInput {
	if strings.TrimSpace(extends) != "" || isGitHubCopilotProviderType(providerType) {
		return nil
	}
	return hc
}

func hasProviderModelOptions(options providerOptions) bool {
	return len(options.Models) > 0 || len(options.ModelUpstreams) > 0 || len(options.ModelDisplayName) > 0 || len(options.ModelCaps) > 0 || len(options.ModelProtocols) > 0
}

func isOpenCodeProviderType(providerType string) bool {
	return providerType == "opencode-zen" || providerType == "opencode-go"
}

func supportedProtocols(providerType string) []string {
	switch providerType {
	case "opencode-zen":
		return []string{"chat", "responses", "messages", "gemini"}
	case "opencode-go":
		return []string{"chat", "responses", "messages"}
	default:
		return nil
	}
}

func protocolDefaultCapabilities(providerType, protocol string) []string {
	if isOpenCodeProviderType(providerType) {
		switch protocol {
		case "chat":
			return []string{"chat"}
		case "responses":
			return []string{"responses"}
		case "messages":
			return []string{"chat", "responses", "messages"}
		case "gemini":
			if providerType == "opencode-zen" {
				return []string{"chat", "responses"}
			}
			return nil
		}
		return nil
	}
	return defaultCapabilities(providerType)
}

func validateModelProtocolValue(providerType, protocol string) error {
	if !isOpenCodeProviderType(providerType) {
		if protocol == "" {
			return nil
		}
		return fmt.Errorf("protocol is only supported by opencode-zen and opencode-go")
	}
	switch protocol {
	case "chat", "responses", "messages", "gemini":
	default:
		return fmt.Errorf("invalid protocol %q (must be chat, responses, messages, or gemini)", protocol)
	}
	if providerType == "opencode-go" && protocol == "gemini" {
		return fmt.Errorf("protocol %q is not supported by provider type %q", protocol, providerType)
	}
	return nil
}

func validateProviderModelProtocols(providerType string, models []providerModelInput) error {
	if !isOpenCodeProviderType(providerType) {
		return nil
	}
	for _, model := range models {
		if model.Protocol == "" {
			return fmt.Errorf("provider type %s requires --model-protocol %s=<protocol> for model %q", providerType, model.Name, model.Name)
		}
		if err := validateModelProtocolValue(providerType, model.Protocol); err != nil {
			return fmt.Errorf("model %q: %w", model.Name, err)
		}
	}
	return nil
}

func protocolServedCapabilities(providerType, protocol string) []string {
	if caps := protocolDefaultCapabilities(providerType, protocol); caps != nil {
		return caps
	}
	return supportedCapabilities(providerType)
}

func buildProviderModelsFromOptions(providerType string, options providerOptions) ([]providerModelInput, error) {
	ordered := make([]string, 0, len(options.Models))
	models := make(map[string]*providerModelInput)
	protocols, err := parseNamedValueSpecs(options.ModelProtocols)
	if err != nil {
		return nil, err
	}
	for name, protocol := range protocols {
		if !isOpenCodeProviderType(providerType) {
			return nil, fmt.Errorf("model %q: protocol is only supported by opencode-zen and opencode-go", name)
		}
		if err := validateModelProtocolValue(providerType, protocol); err != nil {
			return nil, fmt.Errorf("model %q: %w", name, err)
		}
	}
	for _, spec := range options.Models {
		name, upstream, err := parseModelSpec(spec)
		if err != nil {
			return nil, err
		}
		ordered = append(ordered, name)
		models[name] = &providerModelInput{Name: name, UpstreamName: upstream, Protocol: protocols[name], Capabilities: append([]string(nil), protocolDefaultCapabilities(providerType, protocols[name])...)}
	}
	upstreams, err := parseNamedValueSpecs(options.ModelUpstreams)
	if err != nil {
		return nil, err
	}
	displayNames, err := parseNamedValueSpecs(options.ModelDisplayName)
	if err != nil {
		return nil, err
	}
	capabilities, err := parseNamedCSVSpecs(options.ModelCaps)
	if err != nil {
		return nil, err
	}
	for name, upstream := range upstreams {
		model := ensureProviderModel(models, &ordered, name, providerType, protocols[name])
		model.UpstreamName = upstream
	}
	for name, display := range displayNames {
		model := ensureProviderModel(models, &ordered, name, providerType, protocols[name])
		model.DisplayName = display
	}
	for name, caps := range capabilities {
		model := ensureProviderModel(models, &ordered, name, providerType, protocols[name])
		model.Capabilities = caps
	}
	for name, protocol := range protocols {
		model := ensureProviderModel(models, &ordered, name, providerType, protocol)
		model.Protocol = protocol
	}
	out := make([]providerModelInput, 0, len(ordered))
	for _, name := range ordered {
		model := *models[name]
		if model.UpstreamName == "" {
			model.UpstreamName = model.Name
		}
		if len(model.Capabilities) == 0 {
			model.Capabilities = append([]string(nil), protocolDefaultCapabilities(providerType, model.Protocol)...)
		}
		if isOpenCodeProviderType(providerType) {
			if model.Protocol == "" {
				return nil, fmt.Errorf("model %q: provider type %s requires --model-protocol %s=<protocol>", model.Name, providerType, model.Name)
			}
			if err := validateModelProtocolValue(providerType, model.Protocol); err != nil {
				return nil, fmt.Errorf("model %q: %w", model.Name, err)
			}
			for _, cap := range model.Capabilities {
				if !containsName(protocolServedCapabilities(providerType, model.Protocol), cap) {
					return nil, fmt.Errorf("model %q: capability %q is not served by protocol %q", model.Name, cap, model.Protocol)
				}
			}
		}
		out = append(out, model)
	}
	return out, nil
}

func ensureProviderModel(models map[string]*providerModelInput, ordered *[]string, name, providerType, protocol string) *providerModelInput {
	if model, ok := models[name]; ok {
		return model
	}
	model := &providerModelInput{Name: name, UpstreamName: name, Protocol: protocol, Capabilities: append([]string(nil), protocolDefaultCapabilities(providerType, protocol)...)}
	models[name] = model
	*ordered = append(*ordered, name)
	return model
}

func buildAliasTargetsFromOptions(specs []string) ([]aliasTargetInput, error) {
	targets := make([]aliasTargetInput, 0, len(specs))
	for _, spec := range specs {
		parts := strings.SplitN(spec, "/", 2)
		if len(parts) != 2 || parts[0] == "" || parts[1] == "" {
			return nil, fmt.Errorf("invalid target spec %q, want provider/model", spec)
		}
		targets = append(targets, aliasTargetInput{Provider: parts[0], Model: parts[1]})
	}
	return targets, nil
}

func parseNamedValueSpecs(specs []string) (map[string]string, error) {
	out := make(map[string]string, len(specs))
	for _, spec := range specs {
		name, value, err := splitNamedSpec(spec)
		if err != nil {
			return nil, err
		}
		out[name] = value
	}
	return out, nil
}

func parseNamedCSVSpecs(specs []string) (map[string][]string, error) {
	out := make(map[string][]string, len(specs))
	for _, spec := range specs {
		name, value, err := splitNamedSpec(spec)
		if err != nil {
			return nil, err
		}
		out[name] = splitCSV(value)
	}
	return out, nil
}

func splitNamedSpec(spec string) (string, string, error) {
	parts := strings.SplitN(spec, "=", 2)
	if len(parts) != 2 || strings.TrimSpace(parts[0]) == "" {
		return "", "", fmt.Errorf("invalid spec %q, want name=value", spec)
	}
	return strings.TrimSpace(parts[0]), strings.TrimSpace(parts[1]), nil
}

func parseModelSpec(spec string) (string, string, error) {
	name, upstream, err := splitNamedSpec(spec)
	if err == nil {
		return name, upstream, nil
	}
	if strings.TrimSpace(spec) == "" {
		return "", "", fmt.Errorf("invalid model spec %q", spec)
	}
	trimmed := strings.TrimSpace(spec)
	return trimmed, trimmed, nil
}

func splitCSV(value string) []string {
	parts := strings.Split(value, ",")
	out := make([]string, 0, len(parts))
	for _, part := range parts {
		part = strings.TrimSpace(part)
		if part != "" {
			out = append(out, part)
		}
	}
	return out
}

type secretsUpdate struct {
	path  string
	key   string
	value string
}

func writeSecretsUpdate(update secretsUpdate) error {
	return configedit.WriteSecretsUpdate(configedit.SecretsUpdate{Path: update.path, Key: update.key, Value: update.value})
}

func buildSecretsUpdate(update secretsUpdate) ([]byte, error) {
	return configedit.BuildSecretsUpdate(configedit.SecretsUpdate{Path: update.path, Key: update.key, Value: update.value})
}

func readSecretsFile(path string) (map[string]string, error) {
	return configedit.ReadSecretsFile(path)
}

func promptListenerInput(prompts *promptSession, existing *listenerInput, options listenerOptions) (listenerInput, error) {
	defaults := listenerInput{Name: "public", Address: ":8080"}
	if existing != nil {
		defaults = *existing
	}
	if options.Name != "" {
		defaults.Name = options.Name
	}
	if options.Address != "" {
		defaults.Address = options.Address
	}
	if options.ReadHeader != "" {
		defaults.ReadHeader = options.ReadHeader
	}
	if options.Idle != "" {
		defaults.Idle = options.Idle
	}
	if options.Write != "" {
		defaults.Write = options.Write
	}
	if options.NonInteractive {
		if defaults.Name == "" || defaults.Address == "" {
			return listenerInput{}, fmt.Errorf("listener requires name and address in non-interactive mode")
		}
		return defaults, nil
	}
	if prompts.interactiveTUI {
		name := defaults.Name
		address := defaults.Address
		configureTimeouts := defaults.ReadHeader != "" || defaults.Idle != "" || defaults.Write != ""
		if err := prompts.runHuhForm(
			huh.NewGroup(
				huh.NewInput().Title("Listener name").Value(&name).Validate(huh.ValidateNotEmpty()),
				huh.NewInput().Title("Listener address").Value(&address).Validate(huh.ValidateNotEmpty()),
				huh.NewConfirm().Title("Configure timeouts").Description(listenerTimeoutsDescription()).Value(&configureTimeouts),
			).Title("Listener"),
		); err != nil {
			return listenerInput{}, err
		}
		input := listenerInput{Name: strings.TrimSpace(name), Address: strings.TrimSpace(address)}
		if configureTimeouts {
			readHeader := defaults.ReadHeader
			if readHeader == "" {
				readHeader = "30s"
			}
			idle := defaults.Idle
			write := defaults.Write
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("Read header timeout").Description(durationDescription("Read header timeout")).Value(&readHeader).Validate(validateDuration),
					huh.NewInput().Title("Idle timeout").Description(durationDescription("Idle timeout")).Value(&idle).Validate(validateDuration),
					huh.NewInput().Title("Write timeout").Description(durationDescription("Write timeout")).Value(&write).Validate(validateDuration),
				).Title("Listener Timeouts"),
			); err != nil {
				return listenerInput{}, err
			}
			input.ReadHeader = strings.TrimSpace(readHeader)
			input.Idle = strings.TrimSpace(idle)
			input.Write = strings.TrimSpace(write)
		}
		return input, nil
	}
	name, err := prompts.askRequired("Listener name", defaults.Name)
	if err != nil {
		return listenerInput{}, err
	}
	address, err := prompts.askRequired("Listener address", defaults.Address)
	if err != nil {
		return listenerInput{}, err
	}
	configureTimeouts, err := prompts.askYesNo("Configure listener timeouts", defaults.ReadHeader != "" || defaults.Idle != "" || defaults.Write != "")
	if err != nil {
		return listenerInput{}, err
	}
	input := listenerInput{Name: name, Address: address}
	if configureTimeouts {
		readHeaderDefault := defaults.ReadHeader
		if readHeaderDefault == "" {
			readHeaderDefault = "30s"
		}
		input.ReadHeader, err = prompts.askValidated("read_header timeout", readHeaderDefault, validateDuration)
		if err != nil {
			return listenerInput{}, err
		}
		input.Idle, err = prompts.askValidated("idle timeout", defaults.Idle, validateDuration)
		if err != nil {
			return listenerInput{}, err
		}
		input.Write, err = prompts.askValidated("write timeout", defaults.Write, validateDuration)
		if err != nil {
			return listenerInput{}, err
		}
	}
	return input, nil
}

func promptAuthInput(prompts *promptSession, blocks []topLevelBlock, existing *authInput, options authOptions) (authInput, error) {
	defaults := authInput{Name: "main", Mode: "none"}
	if existing != nil {
		defaults = *existing
	}
	if options.Name != "" {
		defaults.Name = options.Name
	}
	if options.Mode != "" {
		defaults.Mode = options.Mode
	}
	if options.RateLimitRPM != "" || options.RateLimitBurst != "" {
		rpm := options.RateLimitRPM
		if rpm == "" && defaults.RateLimit != nil {
			rpm = defaults.RateLimit.RequestsPerMinute
		}
		burst := options.RateLimitBurst
		if burst == "" {
			if defaults.RateLimit != nil && defaults.RateLimit.Burst != "" {
				burst = defaults.RateLimit.Burst
			} else {
				burst = rpm
			}
		}
		defaults.RateLimit = &authRateLimitInput{RequestsPerMinute: rpm, Burst: burst}
	}
	if hasAuthClientOptions(options) {
		clients, err := buildAuthClientsFromOptions(options)
		if err != nil {
			return authInput{}, err
		}
		defaults.Clients = clients
	}
	if options.NonInteractive {
		if defaults.Name == "" || defaults.Mode == "" {
			return authInput{}, fmt.Errorf("auth requires name and mode in non-interactive mode")
		}
		if defaults.Mode == "bearer_static" && len(defaults.Clients) == 0 {
			return authInput{}, fmt.Errorf("auth bearer_static requires at least one client in non-interactive mode")
		}
		return defaults, nil
	}
	availableModels := availablePublicModels(blocks)
	if prompts.interactiveTUI {
		name := defaults.Name
		mode := defaults.Mode
		configureRateLimit := defaults.RateLimit != nil
		if err := prompts.runHuhForm(
			huh.NewGroup(
				huh.NewInput().Title("Auth name").Value(&name).Validate(huh.ValidateNotEmpty()),
				huh.NewSelect[string]().Title("Auth mode").Description(authModeDescription()).Options(
					huh.NewOption("No auth", "none"),
					huh.NewOption("Static bearer tokens", "bearer_static"),
				).Value(&mode),
				huh.NewConfirm().Title("Configure rate limit").Value(&configureRateLimit),
			).Title("Auth"),
		); err != nil {
			return authInput{}, err
		}
		input := authInput{Name: strings.TrimSpace(name), Mode: mode}
		if configureRateLimit {
			rpm := "120"
			burst := rpm
			if defaults.RateLimit != nil {
				rpm = defaults.RateLimit.RequestsPerMinute
				if defaults.RateLimit.Burst != "" {
					burst = defaults.RateLimit.Burst
				}
			}
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("Requests per minute").Description(rateLimitRPMDescription()).Value(&rpm).Validate(validateRequiredPositiveInt),
					huh.NewInput().Title("Burst").Description(rateLimitBurstDescription()).Value(&burst).Validate(validatePositiveInt),
				).Title("Rate Limit"),
			); err != nil {
				return authInput{}, err
			}
			input.RateLimit = &authRateLimitInput{RequestsPerMinute: strings.TrimSpace(rpm), Burst: strings.TrimSpace(burst)}
		}
		if mode == "bearer_static" {
			clients, err := promptAuthClientsInteractive(prompts, availableModels, defaults.Clients)
			if err != nil {
				return authInput{}, err
			}
			input.Clients = clients
		}
		return input, nil
	}
	name, err := prompts.askRequired("Auth block name", defaults.Name)
	if err != nil {
		return authInput{}, err
	}
	mode, err := prompts.askChoiceWithDescription("Auth mode", authModeDescription(), []string{"none", "bearer_static"}, defaults.Mode)
	if err != nil {
		return authInput{}, err
	}
	input := authInput{Name: name, Mode: mode}
	configureRateLimit, err := prompts.askYesNo("Configure rate limit", defaults.RateLimit != nil)
	if err != nil {
		return authInput{}, err
	}
	if configureRateLimit {
		rpmDefault := "120"
		burstDefault := rpmDefault
		if defaults.RateLimit != nil {
			rpmDefault = defaults.RateLimit.RequestsPerMinute
			if defaults.RateLimit.Burst != "" {
				burstDefault = defaults.RateLimit.Burst
			}
		}
		rpm, err := prompts.askValidated("Requests per minute", rpmDefault, validateRequiredPositiveInt)
		if err != nil {
			return authInput{}, err
		}
		burst, err := prompts.askValidated("Burst", burstDefault, validatePositiveInt)
		if err != nil {
			return authInput{}, err
		}
		input.RateLimit = &authRateLimitInput{RequestsPerMinute: rpm, Burst: burst}
	}
	if mode == "bearer_static" {
		if len(defaults.Clients) > 0 {
			keepClients, err := prompts.askYesNo("Keep existing clients", true)
			if err != nil {
				return authInput{}, err
			}
			if keepClients {
				input.Clients = append(input.Clients, defaults.Clients...)
				return input, nil
			}
		}
		for {
			clientName, err := prompts.askRequired("Client name", "")
			if err != nil {
				return authInput{}, err
			}
			token, err := prompts.askValidated(`Client token or env("VAR") expression`, "", validateEnvOrLiteral)
			if err != nil {
				return authInput{}, err
			}
			tenant, err := prompts.ask("Client tenant", "")
			if err != nil {
				return authInput{}, err
			}
			allowedModelsDefault := []string(nil)
			if len(availableModels) > 0 && !prompts.interactiveTUI {
				_, _ = fmt.Fprintln(prompts.out, "Available proxy-visible models (allowed_models may reference any of these, or other names enforced later at request time):")
				for _, item := range availableModels {
					_, _ = fmt.Fprintf(prompts.out, "- %s\n", item)
				}
			}
			if len(availableModels) > 0 && prompts.interactiveTUI {
				allowedModels, err := prompts.askMultiChoice("Allowed models", availableModels, allowedModelsDefault)
				if err != nil {
					return authInput{}, err
				}
				input.Clients = append(input.Clients, authClientInput{Name: clientName, Token: token, Tenant: tenant, AllowedModels: allowedModels})
			} else {
				allowedModels, err := prompts.askCSV("Allowed models (comma-separated)", "")
				if err != nil {
					return authInput{}, err
				}
				input.Clients = append(input.Clients, authClientInput{Name: clientName, Token: token, Tenant: tenant, AllowedModels: allowedModels})
			}
			more, err := prompts.askYesNo("Add another client", false)
			if err != nil {
				return authInput{}, err
			}
			if !more {
				break
			}
		}
	}
	return input, nil
}

func promptProviderInput(prompts *promptSession, existing *providerInput, options providerOptions) (providerInput, secretsUpdate, error) {
	var err error
	defaults := providerInput{ProviderType: "openai"}
	if existing != nil {
		defaults = *existing
	}
	if options.ProviderType != "" {
		defaults.ProviderType = options.ProviderType
	}
	if options.Name != "" {
		defaults.Name = options.Name
	}
	if options.Extends != "" {
		defaults.Extends = options.Extends
	}
	if options.DisplayName != "" {
		defaults.DisplayName = options.DisplayName
	}
	if err := applyProviderTLSOptions(&defaults, existing, options); err != nil {
		return providerInput{}, secretsUpdate{}, err
	}
	if defaults.Extends != "" && (options.BaseURL != "" || options.UpstreamHeaderTimeout != "" || options.UserAgent != "" || options.HasForwardUserAgent || options.HasForwardHeaders || options.HasEnabled || hasProviderModelOptions(options) || hasProviderHealthcheckOptions(options)) {
		return providerInput{}, secretsUpdate{}, fmt.Errorf("--extends cannot be combined with inherited-field flags")
	}
	if options.BaseURL != "" {
		defaults.BaseURL = options.BaseURL
	}
	if options.UpstreamHeaderTimeout != "" {
		if err := validateOptionalPositiveDuration(options.UpstreamHeaderTimeout); err != nil {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("invalid upstream-header-timeout: %w", err)
		}
		defaults.UpstreamHeaderTimeout = options.UpstreamHeaderTimeout
	}
	if options.UserAgent != "" {
		if validateOptionalUserAgent(options.UserAgent) != nil {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("invalid user-agent: must be 1-256 printable ASCII characters without newlines")
		}
		defaults.UserAgent = options.UserAgent
	}
	if options.HasForwardUserAgent {
		defaults.ForwardUserAgent = options.ForwardUserAgent
	}
	if options.HasForwardAuthorization {
		defaults.ForwardAuthorization = options.ForwardAuthorization
	}
	if options.HasAllowInsecureBaseURL {
		defaults.AllowInsecureBaseURL = options.AllowInsecureBaseURL
	}
	if options.HasForwardHeaders {
		if err := validateForwardHeadersCSV(options.ForwardHeaders); err != nil {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("invalid forward-headers: %w", err)
		}
		defaults.ForwardHeaders = parseForwardHeadersCSV(options.ForwardHeaders)
	}
	if err := applyProviderCredentialOptions(&defaults, options); err != nil {
		return providerInput{}, secretsUpdate{}, err
	}
	if defaults.ForwardAuthorization {
		if !config.SupportsForwardAuthorization(config.ProviderType(defaults.ProviderType)) {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("forward_authorization is not supported by %s", defaults.ProviderType)
		}
		if defaults.Credential.Mode != "" && defaults.Credential.Mode != "none" {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("forward_authorization cannot be combined with provider credentials; remove the existing credential first")
		}
	}
	if defaults.AllowInsecureBaseURL && defaults.Extends != "" {
		return providerInput{}, secretsUpdate{}, fmt.Errorf("allow_insecure_base_url is inherited from the base provider and cannot be set on a derived provider")
	}
	if err := applyProviderHealthcheckOptions(&defaults, options); err != nil {
		return providerInput{}, secretsUpdate{}, err
	}
	if options.HasEnabled && !options.Enabled {
		if options.APIKey != "" || options.APIKeyEnv != "" || options.SecretsKey != "" || options.SecretsPath != "" || options.Credential != "" || options.CredentialPath != "" {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("--enabled=false cannot be combined with credential flags")
		}
		if !defaults.HasCallerDeferredTransport() {
			defaults.Credential = providerCredentialInput{Mode: "disabled"}
		}
		enabled := false
		defaults.Enabled = &enabled
	} else if options.HasEnabled {
		enabled := true
		defaults.Enabled = &enabled
	}
	if hasProviderModelOptions(options) {
		models, err := buildProviderModelsFromOptions(defaults.ProviderType, options)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		defaults.Models = preserveProviderModelDeclarations(models, defaults.Models)
	}
	if options.NonInteractive {
		if defaults.Extends == "" {
			if err := validateProviderModelProtocols(defaults.ProviderType, defaults.Models); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
		}
		if defaults.ProviderType == "" || defaults.Name == "" {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("provider requires type and name in non-interactive mode")
		}
		if isGitHubCopilotProviderType(defaults.ProviderType) && defaults.Credential.Mode == "secrets_file" {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("github-copilot providers use --credential/--credential-path referencing a saved login, not API key flags")
		}
		if defaults.Extends != "" {
			if defaults.Credential.Mode == "" && !defaults.ForwardAuthorization && defaults.ProviderType != "opencode-zen" {
				return providerInput{}, secretsUpdate{}, fmt.Errorf("derived provider requires local credential flags in non-interactive mode")
			}
			if isGitHubCopilotProviderType(defaults.ProviderType) && defaults.Credential.Mode != "credential_ref" {
				return providerInput{}, secretsUpdate{}, fmt.Errorf("derived github-copilot provider requires --credential in non-interactive mode")
			}
			defaults.BaseURL = ""
			defaults.UpstreamHeaderTimeout = ""
			defaults.UserAgent = ""
			defaults.ForwardUserAgent = false
			defaults.ForwardHeaders = nil
			defaults.Enabled = nil
			defaults.Models = preservedProviderModelOverlays(existing, defaults.Extends)
			defaults.Healthcheck = nil
			return defaults, providerSecretsUpdate(defaults, options), nil
		}
		if defaults.IsExplicitlyDisabled() {
			return defaults, secretsUpdate{}, nil
		}
		if defaults.ProviderType == "openai-compatible" && defaults.BaseURL == "" {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("provider type openai-compatible requires --base-url in non-interactive mode")
		}
		if isGitHubCopilotProviderType(defaults.ProviderType) && defaults.Credential.Mode == "" {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("github-copilot provider requires --credential referencing a saved login (run `aiproxy login github-copilot` first) or existing credentials in non-interactive mode")
		}
		if defaults.Credential.Mode == "" && !defaults.ForwardAuthorization && defaults.ProviderType != "opencode-zen" {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("provider requires credential flags or existing credentials in non-interactive mode")
		}
		if isGitHubCopilotProviderType(defaults.ProviderType) && defaults.Credential.Mode != "credential_ref" {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("github-copilot providers use --credential/--credential-path referencing a saved login, not API key flags")
		}
		if isGitHubCopilotProviderType(defaults.ProviderType) && defaults.Healthcheck != nil {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("healthcheck is not supported by github-copilot providers (remove it or use --no-healthcheck)")
		}
		if len(defaults.Models) == 0 && len(defaults.ModelPassthroughBlocks) == 0 {
			return providerInput{}, secretsUpdate{}, fmt.Errorf("provider requires at least one model in non-interactive mode")
		}
		return defaults, providerSecretsUpdate(defaults, options), nil
	}
	if prompts.interactiveTUI {
		providerType := defaults.ProviderType
		providerName := defaults.Name
		displayName := defaults.DisplayName
		upstreamHeaderTimeout := defaults.UpstreamHeaderTimeout
		if err := prompts.runHuhForm(
			huh.NewGroup(
				huh.NewSelect[string]().Title("Provider type").Description(providerTypeDescription()).Options(
					huh.NewOption("OpenAI", "openai"),
					huh.NewOption("OpenAI-compatible", "openai-compatible"),
					huh.NewOption("Anthropic", "anthropic"),
					huh.NewOption("Gemini", "gemini"),
					huh.NewOption("OpenCode Zen", "opencode-zen"),
					huh.NewOption("OpenCode Go", "opencode-go"),
					huh.NewOption("GitHub Copilot", "github-copilot"),
					huh.NewOption("ZenMux", "zenmux"),
					huh.NewOption("OpenRouter", "openrouter"),
				).Value(&providerType),
				huh.NewInput().Title("Provider name").Description(providerNameDescription()).Value(&providerName).Validate(validateProviderName),
				huh.NewInput().Title("Display name").Description(providerDisplayNameDescription()).Value(&displayName),
			).Title("Provider"),
		); err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		extends := defaults.Extends
		baseChoices := providerBaseChoices(options, providerType, providerName, defaults.Extends)
		extendsChoice := extendsDefault(baseChoices, defaults.Extends)
		if err := prompts.runHuhForm(
			huh.NewGroup(
				huh.NewSelect[string]().Title("Extends provider").Description("Choose none for a complete provider block").Options(huh.NewOptions(baseChoices...)...).Value(&extendsChoice),
			).Title("Provider Inheritance"),
		); err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		extends = extendsFromChoice(extendsChoice)
		tlsInput, err := promptProviderTLSInput(prompts, defaults, options, extends)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		userAgent := defaults.UserAgent
		forwardUserAgent := defaults.ForwardUserAgent
		forwardHeaders := strings.Join(defaults.ForwardHeaders, ", ")
		if strings.TrimSpace(extends) == "" {
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("Upstream header timeout").Description(upstreamHeaderTimeoutDescription()).Value(&upstreamHeaderTimeout).Validate(validateOptionalPositiveDuration),
				).Title("Upstream Timeout"),
			); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("User agent override").Description(userAgentDescription()).Value(&userAgent).Validate(validateOptionalUserAgent),
					huh.NewConfirm().Title("Forward inbound User-Agent").Description(forwardUserAgentDescription()).Value(&forwardUserAgent),
					huh.NewInput().Title("Forward headers").Description(forwardHeadersDescription()).Value(&forwardHeaders).Validate(validateForwardHeadersCSV),
				).Title("User Agent"),
			); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
		} else {
			userAgent = ""
			forwardUserAgent = false
			forwardHeaders = ""
		}
		baseURL := defaults.BaseURL
		if strings.TrimSpace(extends) != "" {
			baseURL = ""
		} else if providerType == "openai-compatible" {
			if baseURL == "" {
				baseURL = "https://llm.internal/v1"
			}
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("Base URL").Value(&baseURL).Validate(huh.ValidateNotEmpty()),
				).Title("Endpoint"),
			); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
		} else if isOpenCodeProviderType(providerType) {
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("Base URL override").Description(openCodeBaseURLDescription(providerType)).Value(&baseURL),
				).Title("Endpoint"),
			); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
		} else if providerType == "zenmux" {
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("Base URL override").Description(zenMuxBaseURLDescription()).Value(&baseURL),
				).Title("Endpoint"),
			); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
		} else if providerType == "openrouter" {
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("Base URL override").Description(openRouterBaseURLDescription()).Value(&baseURL),
				).Title("Endpoint"),
			); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
		} else if isGitHubCopilotProviderType(providerType) {
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("Base URL override").Description(copilotBaseURLDescription()).Value(&baseURL),
				).Title("Endpoint"),
			); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
		} else {
			baseURL = ""
		}
		allowInsecure := defaults.AllowInsecureBaseURL
		if strings.TrimSpace(extends) == "" && isPlainHTTPBaseURL(baseURL) {
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewConfirm().Title("Allow plain-HTTP upstream").Description(allowInsecureBaseURLDescription()).Value(&allowInsecure),
				).Title("Insecure Transport"),
			); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
		} else {
			allowInsecure = false
		}
		if isGitHubCopilotProviderType(providerType) {
			credential, err := promptCopilotCredentialInteractive(prompts, defaults, strings.TrimSpace(providerName))
			if err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
			models := preservedProviderModelOverlays(existing, extends)
			if strings.TrimSpace(extends) == "" {
				models, err = promptProviderLiteralModels(prompts, providerType, defaults)
				if err != nil {
					return providerInput{}, secretsUpdate{}, err
				}
			}
			return providerInput{
				ProviderType:              providerType,
				Name:                      strings.TrimSpace(providerName),
				Extends:                   strings.TrimSpace(extends),
				DisplayName:               strings.TrimSpace(displayName),
				BaseURL:                   strings.TrimSpace(baseURL),
				TLSClientHello:            tlsInput.TLSClientHello,
				TLSClientHelloSpecFile:    tlsInput.TLSClientHelloSpecFile,
				HasTLSClientHello:         tlsInput.HasTLSClientHello,
				HasTLSClientHelloSpecFile: tlsInput.HasTLSClientHelloSpecFile,
				UpstreamHeaderTimeout:     strings.TrimSpace(upstreamHeaderTimeout),
				UserAgent:                 strings.TrimSpace(userAgent),
				ForwardUserAgent:          forwardUserAgent,
				ForwardHeaders:            parseForwardHeadersCSV(forwardHeaders),
				DeferredTransportBlock:    defaults.DeferredTransportBlock,
				DeferredReceiverBlock:     defaults.DeferredReceiverBlock,
				EncryptedReasoning:        configedit.CloneEncryptedReasoningInput(defaults.EncryptedReasoning),
				AllowInsecureBaseURL:      allowInsecure,
				Credential:                credential,
				Enabled:                   defaults.Enabled,
				Models:                    models,
			}, secretsUpdate{}, nil
		}
		credentialMode := "secrets_file"
		if defaults.Credential.Mode != "" {
			credentialMode = defaults.Credential.Mode
		} else if providerType == "opencode-zen" {
			credentialMode = "none"
		}
		if defaults.ForwardAuthorization {
			credentialMode = "forward_authorization"
		}
		credentialOptions := []huh.Option[string]{
			huh.NewOption("Secrets file", "secrets_file"),
			huh.NewOption(`env("VAR") expression`, "env_expression"),
			huh.NewOption("Inline value", "inline"),
		}
		if providerType == "opencode-zen" {
			credentialOptions = append(credentialOptions, huh.NewOption("No credential (keyless upstream access)", "none"))
		}
		if config.SupportsForwardAuthorization(config.ProviderType(providerType)) {
			credentialOptions = append(credentialOptions, huh.NewOption("Forward client Authorization (sends client credentials upstream)", "forward_authorization"))
		}
		if err := prompts.runHuhForm(
			huh.NewGroup(
				huh.NewSelect[string]().Title("Credential storage").Description(credentialStorageDescription()).Options(
					credentialOptions...,
				).Value(&credentialMode),
			).Title("Credentials"),
		); err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		credential := providerCredentialInput{Mode: credentialMode}
		forwardAuthorization := credentialMode == "forward_authorization"
		if forwardAuthorization {
			credential.Mode = "none"
		}
		update := secretsUpdate{}
		switch credentialMode {
		case "secrets_file":
			secretsPath := defaults.Credential.SecretsPath // pragma: allowlist secret
			if secretsPath == "" {
				secretsPath = defaultSecretsPath()
			}
			secretsKey := defaults.Credential.SecretsKey // pragma: allowlist secret
			if secretsKey == "" {
				secretsKey = providerName // pragma: allowlist secret
			}
			apiKey := ""
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("Secrets path").Value(&secretsPath).Validate(huh.ValidateNotEmpty()),
					huh.NewInput().Title("Secrets key").Value(&secretsKey).Validate(huh.ValidateNotEmpty()),
					huh.NewInput().Title("API key value").Description(apiKeyValueDescription()).Value(&apiKey).Validate(huh.ValidateNotEmpty()),
				).Title("Secrets File"),
			); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
			credential.SecretsPath = strings.TrimSpace(secretsPath)
			credential.SecretsKey = strings.TrimSpace(secretsKey)
			update = secretsUpdate{path: credential.SecretsPath, key: credential.SecretsKey, value: strings.TrimSpace(apiKey)}
		case "env_expression":
			envExpr := defaultProviderEnvExpression(providerType)
			if defaults.Credential.Mode == "env_expression" && defaults.Credential.APIKeyValue != "" {
				envExpr = defaults.Credential.APIKeyValue
			}
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title(`API key env("VAR") expression`).Description(envExpressionShapeDescription()).Value(&envExpr).Validate(validateEnvOrLiteral),
				).Title("Environment Variable"),
			); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
			credential.APIKeyValue = strings.TrimSpace(envExpr)
		case "inline":
			apiKey := defaults.Credential.APIKeyValue // pragma: allowlist secret
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("API key value").Description(apiKeyValueDescription()).Value(&apiKey).Validate(huh.ValidateNotEmpty()),
				).Title("Inline Credential"),
			); err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
			credential.APIKeyValue = strings.TrimSpace(apiKey)
		}
		models := preservedProviderModelOverlays(existing, extends)
		if strings.TrimSpace(extends) == "" {
			models, err = promptProviderLiteralModels(prompts, providerType, defaults)
			if err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
		}
		return providerInput{
			ProviderType:              providerType,
			Name:                      strings.TrimSpace(providerName),
			Extends:                   strings.TrimSpace(extends),
			DisplayName:               strings.TrimSpace(displayName),
			BaseURL:                   strings.TrimSpace(baseURL),
			TLSClientHello:            tlsInput.TLSClientHello,
			TLSClientHelloSpecFile:    tlsInput.TLSClientHelloSpecFile,
			HasTLSClientHello:         tlsInput.HasTLSClientHello,
			HasTLSClientHelloSpecFile: tlsInput.HasTLSClientHelloSpecFile,
			UpstreamHeaderTimeout:     strings.TrimSpace(upstreamHeaderTimeout),
			UserAgent:                 strings.TrimSpace(userAgent),
			ForwardUserAgent:          forwardUserAgent,
			ForwardHeaders:            parseForwardHeadersCSV(forwardHeaders),
			ForwardAuthorization:      forwardAuthorization,
			DeferredTransportBlock:    defaults.DeferredTransportBlock,
			DeferredReceiverBlock:     defaults.DeferredReceiverBlock,
			EncryptedReasoning:        configedit.CloneEncryptedReasoningInput(defaults.EncryptedReasoning),
			AllowInsecureBaseURL:      allowInsecure,
			Credential:                credential,
			Enabled:                   defaults.Enabled,
			Healthcheck:               preservedProviderHealthcheck(defaults.Healthcheck, extends, providerType),
			Models:                    models,
		}, update, nil
	}
	providerType, err := prompts.askChoiceWithDescription("Provider type", providerTypeDescription(), []string{"openai", "openai-compatible", "anthropic", "gemini", "opencode-zen", "opencode-go", "github-copilot", "zenmux", "openrouter"}, defaults.ProviderType)
	if err != nil {
		return providerInput{}, secretsUpdate{}, err
	}
	providerName, err := prompts.askValidated("Provider name", defaults.Name, validateProviderName)
	if err != nil {
		return providerInput{}, secretsUpdate{}, err
	}
	displayName, err := prompts.ask("Display name", defaults.DisplayName)
	if err != nil {
		return providerInput{}, secretsUpdate{}, err
	}
	extends := defaults.Extends
	baseChoices := providerBaseChoices(options, providerType, providerName, defaults.Extends)
	extendsChoice, err := prompts.askChoiceWithDescription("Extends provider", "Choose none for a complete provider block.", baseChoices, extendsDefault(baseChoices, defaults.Extends))
	if err != nil {
		return providerInput{}, secretsUpdate{}, err
	}
	extends = extendsFromChoice(extendsChoice)
	tlsInput, err := promptProviderTLSInput(prompts, defaults, options, extends)
	if err != nil {
		return providerInput{}, secretsUpdate{}, err
	}
	upstreamHeaderTimeout := defaults.UpstreamHeaderTimeout
	userAgent := defaults.UserAgent
	forwardUserAgent := defaults.ForwardUserAgent
	forwardHeaders := strings.Join(defaults.ForwardHeaders, ", ")
	if strings.TrimSpace(extends) == "" {
		upstreamHeaderTimeout, err = prompts.askValidated("Upstream header timeout", defaults.UpstreamHeaderTimeout, validateOptionalPositiveDuration)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		userAgent, err = prompts.askValidated("User agent override", defaults.UserAgent, validateOptionalUserAgent)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		forwardUserAgent, err = prompts.askYesNo("Forward inbound User-Agent", defaults.ForwardUserAgent)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		forwardHeaders, err = prompts.askValidated("Forward headers (comma-separated)", forwardHeaders, validateForwardHeadersCSV)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
	} else {
		userAgent = ""
		forwardUserAgent = false
		forwardHeaders = ""
	}
	baseURL := defaults.BaseURL
	if strings.TrimSpace(extends) != "" {
		baseURL = ""
	} else if providerType == "openai-compatible" {
		if baseURL == "" {
			baseURL = "https://llm.internal/v1"
		}
		baseURL, err = prompts.askRequired("Base URL", baseURL)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
	} else if isOpenCodeProviderType(providerType) {
		_, _ = fmt.Fprintln(prompts.out, openCodeBaseURLDescription(providerType))
		baseURL, err = prompts.ask("Base URL override", baseURL)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
	} else if providerType == "zenmux" {
		_, _ = fmt.Fprintln(prompts.out, zenMuxBaseURLDescription())
		baseURL, err = prompts.ask("Base URL override", baseURL)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
	} else if providerType == "openrouter" {
		_, _ = fmt.Fprintln(prompts.out, openRouterBaseURLDescription())
		baseURL, err = prompts.ask("Base URL override", baseURL)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
	} else if isGitHubCopilotProviderType(providerType) {
		_, _ = fmt.Fprintln(prompts.out, copilotBaseURLDescription())
		baseURL, err = prompts.ask("Base URL override", baseURL)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
	} else {
		baseURL = ""
	}
	allowInsecure := defaults.AllowInsecureBaseURL
	if strings.TrimSpace(extends) == "" && isPlainHTTPBaseURL(baseURL) {
		allowInsecure, err = prompts.askYesNo("Allow plain-HTTP (non-HTTPS) upstream", defaults.AllowInsecureBaseURL)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
	} else {
		allowInsecure = false
	}
	if isGitHubCopilotProviderType(providerType) {
		credential, err := promptCopilotCredentialLineOriented(prompts, defaults, providerName)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		models := preservedProviderModelOverlays(existing, extends)
		if strings.TrimSpace(extends) == "" {
			models, err = promptProviderLiteralModels(prompts, providerType, defaults)
			if err != nil {
				return providerInput{}, secretsUpdate{}, err
			}
		}
		return providerInput{
			ProviderType:              providerType,
			Name:                      providerName,
			Extends:                   strings.TrimSpace(extends),
			DisplayName:               displayName,
			BaseURL:                   baseURL,
			TLSClientHello:            tlsInput.TLSClientHello,
			TLSClientHelloSpecFile:    tlsInput.TLSClientHelloSpecFile,
			HasTLSClientHello:         tlsInput.HasTLSClientHello,
			HasTLSClientHelloSpecFile: tlsInput.HasTLSClientHelloSpecFile,
			UpstreamHeaderTimeout:     upstreamHeaderTimeout,
			UserAgent:                 userAgent,
			ForwardUserAgent:          forwardUserAgent,
			ForwardHeaders:            parseForwardHeadersCSV(forwardHeaders),
			DeferredTransportBlock:    defaults.DeferredTransportBlock,
			DeferredReceiverBlock:     defaults.DeferredReceiverBlock,
			EncryptedReasoning:        configedit.CloneEncryptedReasoningInput(defaults.EncryptedReasoning),
			AllowInsecureBaseURL:      allowInsecure,
			Credential:                credential,
			Enabled:                   defaults.Enabled,
			Models:                    models,
		}, secretsUpdate{}, nil
	}
	credentialDefault := "secrets_file"
	if defaults.Credential.Mode != "" {
		credentialDefault = defaults.Credential.Mode
	} else if providerType == "opencode-zen" {
		credentialDefault = "none"
	}
	if defaults.ForwardAuthorization {
		credentialDefault = "forward_authorization"
	}
	credentialChoices := []string{"secrets_file", "env_expression", "inline"}
	if providerType == "opencode-zen" {
		credentialChoices = append(credentialChoices, "none")
	}
	if config.SupportsForwardAuthorization(config.ProviderType(providerType)) {
		credentialChoices = append(credentialChoices, "forward_authorization")
	}
	credentialMode, err := prompts.askChoiceWithDescription("Credential storage", credentialStorageDescription(), credentialChoices, credentialDefault)
	if err != nil {
		return providerInput{}, secretsUpdate{}, err
	}
	credential := providerCredentialInput{Mode: credentialMode}
	forwardAuthorization := credentialMode == "forward_authorization"
	if forwardAuthorization {
		credential.Mode = "none"
	}
	update := secretsUpdate{}
	switch credentialMode {
	case "secrets_file":
		secretsPathDefault := defaults.Credential.SecretsPath // pragma: allowlist secret
		if secretsPathDefault == "" {
			secretsPathDefault = defaultSecretsPath()
		}
		credential.SecretsPath, err = prompts.askRequired("Secrets path", secretsPathDefault)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		secretsKeyDefault := defaults.Credential.SecretsKey // pragma: allowlist secret
		if secretsKeyDefault == "" {
			secretsKeyDefault = providerName // pragma: allowlist secret
		}
		credential.SecretsKey, err = prompts.askRequired("Secrets key", secretsKeyDefault)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		apiKey, err := prompts.askRequired("API key value", "")
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
		update = secretsUpdate{path: credential.SecretsPath, key: credential.SecretsKey, value: apiKey}
	case "env_expression":
		defaultEnv := defaultProviderEnvExpression(providerType)
		if defaults.Credential.Mode == "env_expression" && defaults.Credential.APIKeyValue != "" {
			defaultEnv = defaults.Credential.APIKeyValue
		}
		credential.APIKeyValue, err = prompts.askValidated("API key env expression", defaultEnv, validateEnvOrLiteral)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
	case "inline":
		credential.APIKeyValue, err = prompts.askRequired("API key value", defaults.Credential.APIKeyValue)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
	}
	models := preservedProviderModelOverlays(existing, extends)
	if strings.TrimSpace(extends) == "" {
		models, err = promptProviderLiteralModels(prompts, providerType, defaults)
		if err != nil {
			return providerInput{}, secretsUpdate{}, err
		}
	}
	return providerInput{
		ProviderType:              providerType,
		Name:                      providerName,
		Extends:                   strings.TrimSpace(extends),
		DisplayName:               displayName,
		BaseURL:                   baseURL,
		TLSClientHello:            tlsInput.TLSClientHello,
		TLSClientHelloSpecFile:    tlsInput.TLSClientHelloSpecFile,
		HasTLSClientHello:         tlsInput.HasTLSClientHello,
		HasTLSClientHelloSpecFile: tlsInput.HasTLSClientHelloSpecFile,
		UpstreamHeaderTimeout:     upstreamHeaderTimeout,
		UserAgent:                 userAgent,
		ForwardUserAgent:          forwardUserAgent,
		ForwardHeaders:            parseForwardHeadersCSV(forwardHeaders),
		ForwardAuthorization:      forwardAuthorization,
		DeferredTransportBlock:    defaults.DeferredTransportBlock,
		DeferredReceiverBlock:     defaults.DeferredReceiverBlock,
		EncryptedReasoning:        configedit.CloneEncryptedReasoningInput(defaults.EncryptedReasoning),
		AllowInsecureBaseURL:      allowInsecure,
		Credential:                credential,
		Enabled:                   defaults.Enabled,
		Healthcheck:               preservedProviderHealthcheck(defaults.Healthcheck, extends, providerType),
		Models:                    models,
	}, update, nil
}

func hasProviderTLSOptions(options providerOptions) bool {
	return options.HasTLSClientHello || options.TLSClientHello != "" || options.HasTLSClientHelloSpecFile || options.TLSClientHelloSpecFile != ""
}

func tlsClientHelloInputValue(value string) string {
	if envExprPattern.MatchString(value) {
		return os.Getenv(value[5 : len(value)-2])
	}
	return value
}

func clearProviderTLSInput(input *providerInput) {
	input.TLSClientHello = ""
	input.TLSClientHelloSpecFile = ""
	input.HasTLSClientHello = false
	input.HasTLSClientHelloSpecFile = false
}

func applyProviderTLSOptions(input *providerInput, existing *providerInput, options providerOptions) error {
	if input.Extends != "" && hasProviderTLSOptions(options) {
		return fmt.Errorf("derived provider cannot declare --tls-client-hello or --tls-client-hello-spec-file; TLS profiles are inherited")
	}
	if options.HasTLSClientHello && options.TLSClientHello == "" {
		return fmt.Errorf("tls-client-hello must not be empty")
	}
	if options.HasTLSClientHelloSpecFile && options.TLSClientHelloSpecFile == "" {
		return fmt.Errorf("tls-client-hello-spec-file must not be empty")
	}
	if options.HasTLSClientHello || options.TLSClientHello != "" {
		input.TLSClientHello = options.TLSClientHello
		input.HasTLSClientHello = true
		if tlsClientHelloInputValue(input.TLSClientHello) != "custom" && !options.HasTLSClientHelloSpecFile && options.TLSClientHelloSpecFile == "" {
			input.TLSClientHelloSpecFile = ""
			input.HasTLSClientHelloSpecFile = false
		}
	}
	if options.HasTLSClientHelloSpecFile || options.TLSClientHelloSpecFile != "" {
		input.TLSClientHelloSpecFile = options.TLSClientHelloSpecFile
		input.HasTLSClientHelloSpecFile = true
	}
	if input.Extends != "" {
		if existing != nil && existing.Extends == "" {
			clearProviderTLSInput(input)
		} else if input.HasTLSClientHello || input.HasTLSClientHelloSpecFile || input.TLSClientHello != "" || input.TLSClientHelloSpecFile != "" {
			return fmt.Errorf("provider %q: derived provider cannot declare tls_client_hello or tls_client_hello_spec_file", input.Name)
		}
		return nil
	}
	selection := tlsClientHelloInputValue(input.TLSClientHello)
	if selection == "" && !input.HasTLSClientHello {
		selection = "native"
	}
	if selection != "custom" {
		if _, err := tlsprofile.ResolveBuiltin(selection); err != nil {
			return fmt.Errorf("provider %q: %w", input.Name, err)
		}
		if input.HasTLSClientHelloSpecFile || input.TLSClientHelloSpecFile != "" {
			return fmt.Errorf("provider %q: tls_client_hello_spec_file cannot be declared unless tls_client_hello is custom", input.Name)
		}
	}
	return nil
}

func promptProviderTLSInput(prompts *promptSession, input providerInput, options providerOptions, extends string) (providerInput, error) {
	input.Extends = strings.TrimSpace(extends)
	if strings.TrimSpace(extends) != "" {
		if hasProviderTLSOptions(options) {
			return providerInput{}, fmt.Errorf("derived provider cannot declare TLS profile flags; TLS profiles are inherited")
		}
		clearProviderTLSInput(&input)
		_, _ = fmt.Fprintln(prompts.out, "TLS ClientHello profile and custom source are inherited from the base provider.")
		return input, nil
	}
	if !options.HasTLSClientHello && options.TLSClientHello == "" {
		choices := append([]string{"default"}, tlsprofile.BuiltinSelectors()...)
		choices = append(choices, "custom")
		choice := input.TLSClientHello
		if choice == "" {
			choice = "default"
		} else if envExprPattern.MatchString(choice) {
			choices = append(choices, "keep env expression")
			choice = "keep env expression"
		}
		choice, err := prompts.askChoiceWithDescription("TLS ClientHello profile", "Default uses native Go TLS. Browser profiles change only ClientHello; custom loads a supplied JSON file and never detects Bun.", choices, choice)
		if err != nil {
			return providerInput{}, err
		}
		switch choice {
		case "default":
			if options.HasTLSClientHelloSpecFile || options.TLSClientHelloSpecFile != "" {
				return providerInput{}, fmt.Errorf("tls_client_hello_spec_file cannot be declared unless tls_client_hello is custom")
			}
			clearProviderTLSInput(&input)
		case "keep env expression":
		default:
			input.TLSClientHello = choice
			input.HasTLSClientHello = true
			if choice != "custom" && !options.HasTLSClientHelloSpecFile && options.TLSClientHelloSpecFile == "" {
				input.TLSClientHelloSpecFile = ""
				input.HasTLSClientHelloSpecFile = false
			}
		}
	}
	if tlsClientHelloInputValue(input.TLSClientHello) == "custom" && !options.HasTLSClientHelloSpecFile && options.TLSClientHelloSpecFile == "" {
		reference, err := prompts.askValidated("TLS ClientHello spec file (relative to the config directory or absolute)", input.TLSClientHelloSpecFile, func(reference string) error {
			candidate := input
			candidate.TLSClientHelloSpecFile = reference
			candidate.HasTLSClientHelloSpecFile = true
			return config.ValidateProviderTLSProfiles([]byte(renderProviderBlock(candidate)), options.ConfigFilename)
		})
		if err != nil {
			return providerInput{}, err
		}
		input.TLSClientHelloSpecFile = reference
		input.HasTLSClientHelloSpecFile = true
	}
	if err := config.ValidateProviderTLSProfiles([]byte(renderProviderBlock(input)), options.ConfigFilename); err != nil {
		return providerInput{}, err
	}
	return input, nil
}

func promptProviderLiteralModels(prompts *promptSession, providerType string, defaults providerInput) ([]providerModelInput, error) {
	if len(defaults.Models) == 0 && len(defaults.ModelPassthroughBlocks) != 0 {
		add, err := prompts.askYesNo("Add literal models", false)
		if err != nil || !add {
			return nil, err
		}
	}
	return promptProviderModels(prompts, providerType, defaults.Models)
}

func promptProviderModels(prompts *promptSession, providerType string, existing []providerModelInput) ([]providerModelInput, error) {
	if prompts.interactiveTUI {
		return promptProviderModelsInteractive(prompts, providerType, existing)
	}
	if len(existing) > 0 {
		if !isOpenCodeProviderType(providerType) || allModelsHaveProtocol(providerType, existing) {
			keepModels, err := prompts.askYesNo("Keep existing models", true)
			if err != nil {
				return nil, err
			}
			if keepModels {
				return append([]providerModelInput(nil), existing...), nil
			}
		} else {
			_, _ = fmt.Fprintln(prompts.out, "Existing models are missing the required protocol for "+providerType+"; enter the models again.")
		}
	}
	var models []providerModelInput
	defaultCaps := defaultCapabilities(providerType)
	for {
		name, err := prompts.askValidated("Model name", "", validateModelName)
		if err != nil {
			return nil, err
		}
		displayName, err := prompts.ask("Model display name", "")
		if err != nil {
			return nil, err
		}
		upstreamName, err := prompts.ask("Upstream model name", name)
		if err != nil {
			return nil, err
		}
		protocol := ""
		capsDefault := defaultCaps
		if isOpenCodeProviderType(providerType) {
			protocol, err = prompts.askChoiceWithDescription("Protocol", modelProtocolDescription(providerType), supportedProtocols(providerType), "chat")
			if err != nil {
				return nil, err
			}
			capsDefault = protocolDefaultCapabilities(providerType, protocol)
		}
		capabilities, err := prompts.askMultiChoiceWithDescription("Capabilities", capabilitySelectionDescription(providerType), supportedCapabilities(providerType), capsDefault)
		if err != nil {
			return nil, err
		}
		models = append(models, providerModelInput{Name: name, DisplayName: displayName, UpstreamName: upstreamName, Protocol: protocol, Capabilities: capabilities})
		more, err := prompts.askYesNo("Add another model", false)
		if err != nil {
			return nil, err
		}
		if !more {
			break
		}
	}
	return preserveProviderModelDeclarations(models, existing), nil
}

func promptProviderModelsInteractive(prompts *promptSession, providerType string, existing []providerModelInput) ([]providerModelInput, error) {
	models := append([]providerModelInput(nil), existing...)
	for {
		actions := []string{"add"}
		if len(models) > 0 {
			actions = append(actions, "edit", "delete", "done")
		} else {
			actions = append(actions, "done")
		}
		defaultAction := "add"
		if len(models) > 0 {
			defaultAction = "done"
		}
		action, err := prompts.askChoice("Model action", actions, defaultAction)
		if err != nil {
			return nil, err
		}
		switch action {
		case "add":
			model, err := promptProviderModelInteractive(prompts, providerType, nil)
			if err != nil {
				return nil, err
			}
			models, err = upsertProviderModel(models, model, "")
			if err != nil {
				_, _ = fmt.Fprintln(prompts.out, err.Error())
			}
		case "edit":
			selectedName, err := prompts.askChoice("Model to edit", providerModelNames(models), models[0].Name)
			if err != nil {
				return nil, err
			}
			current := findProviderModel(models, selectedName)
			model, err := promptProviderModelInteractive(prompts, providerType, current)
			if err != nil {
				return nil, err
			}
			models, err = upsertProviderModel(models, model, selectedName)
			if err != nil {
				_, _ = fmt.Fprintln(prompts.out, err.Error())
			}
		case "delete":
			selectedName, err := prompts.askChoice("Model to delete", providerModelNames(models), models[0].Name)
			if err != nil {
				return nil, err
			}
			models = removeProviderModel(models, selectedName)
		case "done":
			if len(models) == 0 {
				_, _ = fmt.Fprintln(prompts.out, "Add at least one model.")
				continue
			}
			if err := validateProviderModelProtocols(providerType, models); err != nil {
				_, _ = fmt.Fprintln(prompts.out, err.Error()+".")
				continue
			}
			return models, nil
		}
	}
}

func promptProviderModelInteractive(prompts *promptSession, providerType string, existing *providerModelInput) (providerModelInput, error) {
	name := ""
	displayName := ""
	upstreamName := ""
	protocol := ""
	capabilities := defaultCapabilities(providerType)
	upstreamHeadersExpr := ""
	deferredTransportBlock := ""
	var encryptedReasoning *configedit.EncryptedReasoningInput
	if existing != nil {
		name = existing.Name
		displayName = existing.DisplayName
		upstreamName = existing.UpstreamName
		protocol = existing.Protocol
		capabilities = append([]string(nil), existing.Capabilities...)
		upstreamHeadersExpr = existing.UpstreamHeadersExpr
		deferredTransportBlock = existing.DeferredTransportBlock
		encryptedReasoning = configedit.CloneEncryptedReasoningInput(existing.EncryptedReasoning)
	}
	if err := prompts.runHuhForm(
		huh.NewGroup(
			huh.NewInput().Title("Model name").Description(modelNameDescription()).Value(&name).Validate(validateModelName),
			huh.NewInput().Title("Model display name").Value(&displayName),
			huh.NewInput().Title("Upstream model name").Description(upstreamModelDescription()).Value(&upstreamName),
		).Title("Model"),
	); err != nil {
		return providerModelInput{}, err
	}
	if strings.TrimSpace(upstreamName) == "" {
		upstreamName = name
	}
	if isOpenCodeProviderType(providerType) {
		selectedProtocol, err := prompts.askChoiceWithDescription("Protocol", modelProtocolDescription(providerType), supportedProtocols(providerType), defaultProtocolChoice(providerType, protocol))
		if err != nil {
			return providerModelInput{}, err
		}
		protocol = selectedProtocol
		if existing == nil || len(capabilities) == 0 {
			capabilities = protocolDefaultCapabilities(providerType, protocol)
		}
	}
	selectedCaps, err := prompts.askMultiChoiceWithDescription("Capabilities", capabilitySelectionDescription(providerType), supportedCapabilities(providerType), capabilities)
	if err != nil {
		return providerModelInput{}, err
	}
	return providerModelInput{
		Name:                   strings.TrimSpace(name),
		DisplayName:            strings.TrimSpace(displayName),
		UpstreamName:           strings.TrimSpace(upstreamName),
		Protocol:               protocol,
		Capabilities:           selectedCaps,
		UpstreamHeadersExpr:    upstreamHeadersExpr,
		DeferredTransportBlock: deferredTransportBlock,
		EncryptedReasoning:     encryptedReasoning,
	}, nil
}

func allModelsHaveProtocol(providerType string, models []providerModelInput) bool {
	for _, model := range models {
		if validateModelProtocolValue(providerType, model.Protocol) != nil {
			return false
		}
	}
	return len(models) > 0
}

func defaultProtocolChoice(providerType, current string) string {
	if validateModelProtocolValue(providerType, current) == nil && current != "" {
		return current
	}
	return "chat"
}

func promptAuthClientsInteractive(prompts *promptSession, availableModels []string, existing []authClientInput) ([]authClientInput, error) {
	clients := append([]authClientInput(nil), existing...)
	for {
		actions := []string{"add"}
		if len(clients) > 0 {
			actions = append(actions, "edit", "delete", "done")
		} else {
			actions = append(actions, "done")
		}
		defaultAction := "add"
		if len(clients) > 0 {
			defaultAction = "done"
		}
		action, err := prompts.askChoice("Client action", actions, defaultAction)
		if err != nil {
			return nil, err
		}
		switch action {
		case "add":
			client, err := promptAuthClientInteractive(prompts, availableModels, nil)
			if err != nil {
				return nil, err
			}
			clients, err = upsertAuthClient(clients, client, "")
			if err != nil {
				_, _ = fmt.Fprintln(prompts.out, err.Error())
			}
		case "edit":
			selectedName, err := prompts.askChoice("Client to edit", authClientNames(clients), clients[0].Name)
			if err != nil {
				return nil, err
			}
			current := findAuthClient(clients, selectedName)
			client, err := promptAuthClientInteractive(prompts, availableModels, current)
			if err != nil {
				return nil, err
			}
			clients, err = upsertAuthClient(clients, client, selectedName)
			if err != nil {
				_, _ = fmt.Fprintln(prompts.out, err.Error())
			}
		case "delete":
			selectedName, err := prompts.askChoice("Client to delete", authClientNames(clients), clients[0].Name)
			if err != nil {
				return nil, err
			}
			clients = removeAuthClient(clients, selectedName)
		case "done":
			if len(clients) == 0 {
				_, _ = fmt.Fprintln(prompts.out, "Add at least one client.")
				continue
			}
			return clients, nil
		}
	}
}

func promptAuthClientInteractive(prompts *promptSession, availableModels []string, existing *authClientInput) (authClientInput, error) {
	name := ""
	token := ""
	tenant := ""
	allowedModels := []string(nil)
	if existing != nil {
		name = existing.Name
		token = existing.Token
		tenant = existing.Tenant
		allowedModels = append([]string(nil), existing.AllowedModels...)
	}
	if err := prompts.runHuhForm(
		huh.NewGroup(
			huh.NewInput().Title("Client name").Value(&name).Validate(huh.ValidateNotEmpty()),
			huh.NewInput().Title(`Client token or env("VAR") expression`).Description(envExpressionShapeDescription()).Value(&token).Validate(validateEnvOrLiteral),
			huh.NewInput().Title("Client tenant").Value(&tenant),
		).Title("Client"),
	); err != nil {
		return authClientInput{}, err
	}
	var err error
	if len(availableModels) > 0 {
		allowedModels, err = prompts.askMultiChoiceWithDescription("Allowed models", allowedModelsDescription(), availableModels, allowedModels)
	} else {
		allowedModels, err = prompts.askCSV("Allowed models (comma-separated)", strings.Join(allowedModels, ","))
	}
	if err != nil {
		return authClientInput{}, err
	}
	return authClientInput{Name: strings.TrimSpace(name), Token: strings.TrimSpace(token), Tenant: strings.TrimSpace(tenant), AllowedModels: allowedModels}, nil
}

func normalizeAliasProviders(values []string) []string {
	out := make([]string, 0, len(values))
	for _, v := range values {
		for _, part := range strings.Split(v, ",") {
			part = strings.TrimSpace(part)
			if part != "" {
				out = append(out, part)
			}
		}
	}
	return out
}

func promptAliasInput(prompts *promptSession, blocks []topLevelBlock, existing *aliasInput, options aliasOptions) (aliasInput, error) {
	defaults := aliasInput{Name: "", Algorithm: "round_robin"}
	if existing != nil {
		defaults = *existing
	}
	if options.Name != "" {
		defaults.Name = options.Name
	}
	if options.Algorithm != "" {
		defaults.Algorithm = options.Algorithm
	}
	hasOptTargets := len(options.Targets) > 0
	hasOptShorthand := len(options.Providers) > 0 || options.Model != ""
	if hasOptTargets && hasOptShorthand {
		return aliasInput{}, fmt.Errorf("alias --target cannot be combined with --providers/--model")
	}
	if hasOptShorthand {
		if len(options.Providers) > 0 {
			defaults.Providers = normalizeAliasProviders(options.Providers)
		}
		if options.Model != "" {
			defaults.Model = strings.TrimSpace(options.Model)
		}
		defaults.Targets = nil
	} else if hasOptTargets {
		targets, err := buildAliasTargetsFromOptions(options.Targets)
		if err != nil {
			return aliasInput{}, err
		}
		defaults.Targets = targets
		defaults.Providers = nil
		defaults.Model = ""
	}
	useShorthand := len(defaults.Providers) > 0 || defaults.Model != ""
	if options.NonInteractive {
		if defaults.Name == "" || defaults.Algorithm == "" {
			return aliasInput{}, fmt.Errorf("alias requires name, algorithm, and at least one target in non-interactive mode")
		}
		if useShorthand {
			if len(defaults.Providers) == 0 || defaults.Model == "" {
				return aliasInput{}, fmt.Errorf("alias shorthand requires --providers and --model in non-interactive mode")
			}
		} else if len(defaults.Targets) == 0 {
			return aliasInput{}, fmt.Errorf("alias requires name, algorithm, and at least one target in non-interactive mode")
		}
		affinity, err := promptAliasSessionAffinity(prompts, defaults.SessionAffinity, options)
		if err != nil {
			return aliasInput{}, err
		}
		defaults.SessionAffinity = affinity
		defaults.EncryptedReasoning, err = applyAliasEncryptedReasoning(prompts, defaults.EncryptedReasoning, options)
		return defaults, err
	}
	available := availableProviderModels(blocks)
	if len(available) > 0 && !prompts.interactiveTUI {
		_, _ = fmt.Fprintln(prompts.out, "Available provider/model targets:")
		for _, item := range available {
			_, _ = fmt.Fprintf(prompts.out, "- %s\n", item)
		}
	}
	if prompts.interactiveTUI {
		name := defaults.Name
		algorithm := defaults.Algorithm
		if err := prompts.runHuhForm(
			huh.NewGroup(
				huh.NewInput().Title("Alias name").Description(aliasNameDescription()).Value(&name).Validate(validateAliasName),
				huh.NewSelect[string]().Title("Alias algorithm").Description(aliasAlgorithmDescription()).Options(
					huh.NewOption("Round robin", "round_robin"),
					huh.NewOption("Least connections", "least_connections"),
				).Value(&algorithm),
			).Title("Alias"),
		); err != nil {
			return aliasInput{}, err
		}
		input := aliasInput{Name: strings.TrimSpace(name), Algorithm: algorithm, RetryStatusCodes: defaults.RetryStatusCodes}
		if useShorthand {
			model, err := prompts.askRequired("Alias model", defaults.Model)
			if err != nil {
				return aliasInput{}, err
			}
			providers, err := promptAliasShorthandProviders(prompts, providerBlockNames(blocks), defaults.Providers)
			if err != nil {
				return aliasInput{}, err
			}
			input.Model = strings.TrimSpace(model)
			input.Providers = providers
			return finishAliasInput(prompts, input, defaults, options)
		}
		if len(available) > 0 {
			targets, err := prompts.askAliasTargets("Alias targets", available, defaults.Targets)
			if err != nil {
				return aliasInput{}, err
			}
			input.Targets = targets
			return finishAliasInput(prompts, input, defaults, options)
		}
		if len(defaults.Targets) > 0 {
			keepTargets, err := prompts.askYesNo("Keep existing targets", true)
			if err != nil {
				return aliasInput{}, err
			}
			if keepTargets {
				input.Targets = append(input.Targets, defaults.Targets...)
				return finishAliasInput(prompts, input, defaults, options)
			}
		}
		for {
			providerName, err := prompts.askRequired("Target provider", "")
			if err != nil {
				return aliasInput{}, err
			}
			modelName, err := prompts.askRequired("Target model", "")
			if err != nil {
				return aliasInput{}, err
			}
			input.Targets = append(input.Targets, aliasTargetInput{Provider: providerName, Model: modelName})
			more, err := prompts.askYesNo("Add another target", false)
			if err != nil {
				return aliasInput{}, err
			}
			if !more {
				break
			}
		}
		return finishAliasInput(prompts, input, defaults, options)
	}
	name, err := prompts.askValidated("Alias name", defaults.Name, validateAliasName)
	if err != nil {
		return aliasInput{}, err
	}
	algorithm, err := prompts.askChoiceWithDescription("Alias algorithm", aliasAlgorithmDescription(), []string{"round_robin", "least_connections"}, defaults.Algorithm)
	if err != nil {
		return aliasInput{}, err
	}
	input := aliasInput{Name: name, Algorithm: algorithm, RetryStatusCodes: defaults.RetryStatusCodes}
	if useShorthand {
		model, err := prompts.askRequired("Alias model", defaults.Model)
		if err != nil {
			return aliasInput{}, err
		}
		providers, err := promptAliasShorthandProviders(prompts, providerBlockNames(blocks), defaults.Providers)
		if err != nil {
			return aliasInput{}, err
		}
		input.Model = strings.TrimSpace(model)
		input.Providers = providers
		return finishAliasInput(prompts, input, defaults, options)
	}
	if len(available) > 0 {
		targets, err := prompts.askAliasTargets("Alias targets", available, defaults.Targets)
		if err != nil {
			return aliasInput{}, err
		}
		input.Targets = targets
		return finishAliasInput(prompts, input, defaults, options)
	}
	if len(defaults.Targets) > 0 {
		keepTargets, err := prompts.askYesNo("Keep existing targets", true)
		if err != nil {
			return aliasInput{}, err
		}
		if keepTargets {
			input.Targets = append(input.Targets, defaults.Targets...)
			return finishAliasInput(prompts, input, defaults, options)
		}
	}
	for {
		providerName, err := prompts.askRequired("Target provider", "")
		if err != nil {
			return aliasInput{}, err
		}
		modelName, err := prompts.askRequired("Target model", "")
		if err != nil {
			return aliasInput{}, err
		}
		input.Targets = append(input.Targets, aliasTargetInput{Provider: providerName, Model: modelName})
		more, err := prompts.askYesNo("Add another target", false)
		if err != nil {
			return aliasInput{}, err
		}
		if !more {
			break
		}
	}
	return finishAliasInput(prompts, input, defaults, options)
}

func promptAliasShorthandProviders(prompts *promptSession, providerNames, def []string) ([]string, error) {
	if len(providerNames) > 0 {
		selected, err := prompts.askMultiChoiceWithDescription("Alias providers", "One target per provider using the shared model name", providerNames, def)
		if err != nil {
			return nil, err
		}
		if len(selected) == 0 {
			return nil, fmt.Errorf("select at least one provider")
		}
		return selected, nil
	}
	if len(def) > 0 {
		keep, err := prompts.askYesNo("Keep existing providers", true)
		if err != nil {
			return nil, err
		}
		if keep {
			return append([]string(nil), def...), nil
		}
	}
	providers, err := prompts.askCSV("Alias providers (comma-separated)", strings.Join(def, ","))
	if err != nil {
		return nil, err
	}
	if len(providers) == 0 {
		return nil, fmt.Errorf("alias shorthand requires at least one provider")
	}
	return providers, nil
}

func finishAliasInput(prompts *promptSession, input aliasInput, defaults aliasInput, options aliasOptions) (aliasInput, error) {
	affinity, err := promptAliasSessionAffinity(prompts, defaults.SessionAffinity, options)
	if err != nil {
		return aliasInput{}, err
	}
	input.SessionAffinity = affinity
	input.EncryptedReasoning, err = applyAliasEncryptedReasoning(prompts, defaults.EncryptedReasoning, options)
	return input, err
}

func applyAliasEncryptedReasoning(prompts *promptSession, existing *aliasEncryptedReasoningInput, options aliasOptions) (*aliasEncryptedReasoningInput, error) {
	return promptEncryptedReasoningInput(prompts, "Alias", existing, options.Reasoning, options.NonInteractive)
}

func promptAliasSessionAffinity(prompts *promptSession, existing *aliasSessionAffinityInput, options aliasOptions) (*aliasSessionAffinityInput, error) {
	if options.NoSessionAffinity {
		return nil, nil
	}
	if options.HasAffinityHeaders {
		return &aliasSessionAffinityInput{Headers: normalizeAffinityHeaders(options.AffinityHeaders)}, nil
	}
	if options.NonInteractive {
		return existing, nil
	}
	enabled, err := prompts.askYesNo("Enable session affinity", existing != nil)
	if err != nil {
		return nil, err
	}
	if !enabled {
		return nil, nil
	}
	def := ""
	if existing != nil && len(existing.Headers) > 0 {
		def = strings.Join(existing.Headers, ", ")
	}
	raw, err := prompts.askValidated("Affinity headers (comma-separated, empty for defaults)", def, func(string) error { return nil })
	if err != nil {
		return nil, err
	}
	return &aliasSessionAffinityInput{Headers: normalizeAffinityHeaders(strings.Split(raw, ","))}, nil
}

func normalizeAffinityHeaders(values []string) []string {
	var out []string
	seen := make(map[string]bool)
	for _, value := range values {
		for _, part := range strings.Split(value, ",") {
			name := strings.ToLower(strings.TrimSpace(part))
			if name == "" || seen[name] {
				continue
			}
			seen[name] = true
			out = append(out, name)
		}
	}
	return out
}

func promptProviderHealthInput(prompts *promptSession, existing *providerHealthInput, options providerHealthOptions) (providerHealthInput, error) {
	defaults := providerHealthInput{Cooldown: "30s"}
	if existing != nil {
		defaults = *existing
	}
	if options.RedisURL != "" {
		defaults.RedisURL = options.RedisURL
	}
	if options.KeyPrefix != "" {
		defaults.KeyPrefix = options.KeyPrefix
	}
	if options.Cooldown != "" {
		defaults.Cooldown = options.Cooldown
	}
	if options.CacheTTL != "" {
		defaults.CacheTTL = options.CacheTTL
	}
	if options.NonInteractive {
		return defaults, nil
	}
	if prompts.interactiveTUI {
		redisURL := defaults.RedisURL
		cooldown := defaults.Cooldown
		if cooldown == "" {
			cooldown = "30s"
		}
		cacheTTL := defaults.CacheTTL
		if cacheTTL == "" {
			cacheTTL = "30s"
		}
		if err := prompts.runHuhForm(
			huh.NewGroup(
				huh.NewInput().Title("Redis URL").Description(providerHealthRedisDescription()).Value(&redisURL),
				huh.NewInput().Title("Cooldown").Description(providerHealthCooldownDescription()).Value(&cooldown).Validate(validateDuration),
				huh.NewInput().Title("Cache TTL").Description(providerHealthCacheTTLDescription()).Value(&cacheTTL).Validate(validateDuration),
			).Title("Provider Health"),
		); err != nil {
			return providerHealthInput{}, err
		}
		keyPrefix := ""
		if strings.TrimSpace(redisURL) != "" {
			keyPrefix = defaults.KeyPrefix
			if keyPrefix == "" {
				keyPrefix = "aiproxy:provider-health"
			}
			if err := prompts.runHuhForm(
				huh.NewGroup(
					huh.NewInput().Title("Redis key prefix").Description(providerHealthKeyPrefixDescription()).Value(&keyPrefix),
				).Title("Redis Key Prefix"),
			); err != nil {
				return providerHealthInput{}, err
			}
		}
		return providerHealthInput{RedisURL: strings.TrimSpace(redisURL), KeyPrefix: strings.TrimSpace(keyPrefix), Cooldown: strings.TrimSpace(cooldown), CacheTTL: strings.TrimSpace(cacheTTL)}, nil
	}
	redisURL, err := prompts.ask("Redis URL", defaults.RedisURL)
	if err != nil {
		return providerHealthInput{}, err
	}
	keyPrefix := ""
	if redisURL != "" {
		keyPrefixDefault := defaults.KeyPrefix
		if keyPrefixDefault == "" {
			keyPrefixDefault = "aiproxy:provider-health"
		}
		keyPrefix, err = prompts.ask("Redis key prefix", keyPrefixDefault)
		if err != nil {
			return providerHealthInput{}, err
		}
	}
	cooldownDefault := defaults.Cooldown
	if cooldownDefault == "" {
		cooldownDefault = "30s"
	}
	cooldown, err := prompts.askValidated("Cooldown", cooldownDefault, validateDuration)
	if err != nil {
		return providerHealthInput{}, err
	}
	cacheTTLDefault := defaults.CacheTTL
	if cacheTTLDefault == "" {
		cacheTTLDefault = "30s"
	}
	cacheTTL, err := prompts.askValidated("Cache TTL", cacheTTLDefault, validateDuration)
	if err != nil {
		return providerHealthInput{}, err
	}
	return providerHealthInput{RedisURL: redisURL, KeyPrefix: keyPrefix, Cooldown: cooldown, CacheTTL: cacheTTL}, nil
}

func providerHealthCacheTTLDescription() string {
	return "How long to use the last known health snapshot when Redis/backend reads fail (default 30s)."
}

func promptLoggingInput(prompts *promptSession, existing *loggingInput, options loggingOptions) (loggingInput, error) {
	defaults := loggingInput{Level: "info", AccessLog: true}
	if existing != nil {
		defaults = *existing
	}
	if options.Level != "" {
		defaults.Level = options.Level
	}
	if options.HasAccessLog {
		defaults.AccessLog = options.AccessLog
	}
	if options.NonInteractive {
		return defaults, nil
	}
	if prompts.interactiveTUI {
		level := defaults.Level
		accessLog := defaults.AccessLog
		if err := prompts.runHuhForm(
			huh.NewGroup(
				huh.NewSelect[string]().Title("Log level").Description(loggingLevelDescription()).Options(huh.NewOptions("debug", "info", "warn", "error")...).Value(&level),
				huh.NewConfirm().Title("Enable access log").Value(&accessLog),
			).Title("Logging"),
		); err != nil {
			return loggingInput{}, err
		}
		return loggingInput{Level: level, AccessLog: accessLog, PayloadLog: defaults.PayloadLog}, nil
	}
	level, err := prompts.askChoiceWithDescription("Log level", loggingLevelDescription(), []string{"debug", "info", "warn", "error"}, defaults.Level)
	if err != nil {
		return loggingInput{}, err
	}
	accessLog, err := prompts.askYesNo("Enable access log", defaults.AccessLog)
	if err != nil {
		return loggingInput{}, err
	}
	return loggingInput{Level: level, AccessLog: accessLog, PayloadLog: defaults.PayloadLog}, nil
}

func newPromptSession(in io.Reader, out io.Writer) promptSession {
	return promptSession{
		in:             bufio.NewReader(in),
		rawIn:          in,
		out:            out,
		interactiveTUI: supportsInteractivePrompts(in, out),
	}
}

func supportsInteractivePrompts(in io.Reader, out io.Writer) bool {
	inFile, ok := in.(*os.File)
	if !ok || !term.IsTerminal(int(inFile.Fd())) {
		return false
	}
	outFile, ok := out.(*os.File)
	if !ok || !term.IsTerminal(int(outFile.Fd())) {
		return false
	}
	return true
}

func (p *promptSession) runHuhField(field huh.Field) error {
	if !p.interactiveTUI {
		return errors.New("interactive prompt UI unavailable")
	}
	return p.runHuhForm(huh.NewGroup(field))
}

func (p *promptSession) runHuhForm(groups ...*huh.Group) error {
	if !p.interactiveTUI {
		return errors.New("interactive prompt UI unavailable")
	}
	return huh.NewForm(groups...).WithInput(p.rawIn).WithOutput(p.out).WithShowHelp(false).WithWidth(88).WithTheme(configureFormTheme()).Run()
}

func (p *promptSession) confirmWrite(title, summary string) error {
	if !p.interactiveTUI {
		return nil
	}
	confirmed := false
	return p.runHuhForm(
		huh.NewGroup(
			huh.NewNote().Title(title).Description(summary),
			huh.NewConfirm().Title("Apply these changes").Value(&confirmed).Validate(func(value bool) error {
				if !value {
					return errors.New("confirm to continue")
				}
				return nil
			}),
		).Title("Review"),
	)
}

func buildReviewSummary(lines []string, preview string) string {
	var b strings.Builder
	for _, line := range lines {
		if strings.TrimSpace(line) == "" {
			continue
		}
		if b.Len() > 0 {
			b.WriteString("\n")
		}
		b.WriteString(line)
	}
	trimmedPreview := strings.TrimSpace(preview)
	if trimmedPreview == "" {
		return b.String()
	}
	if b.Len() > 0 {
		b.WriteString("\n\n")
	}
	b.WriteString(trimmedPreview)
	return b.String()
}

func configureFormTheme() huh.Theme {
	return huh.ThemeFunc(func(bool) *huh.Styles {
		return configureFormStyles()
	})
}

func configureFormStyles() *huh.Styles {
	styles := huh.ThemeCharm(false)
	styles.Form.Base = styles.Form.Base.Padding(1, 2)
	styles.Group.Base = styles.Group.Base.PaddingBottom(1)
	styles.Group.Title = styles.Group.Title.Bold(true).Foreground(lipgloss.Color("#E2E8F0")).Background(lipgloss.Color("#0F172A")).Padding(0, 1)
	styles.Group.Description = styles.Group.Description.Foreground(lipgloss.Color("#94A3B8"))
	styles.FieldSeparator = lipgloss.NewStyle().Foreground(lipgloss.Color("#1E293B"))
	styles.Focused.Title = styles.Focused.Title.Bold(true).Foreground(lipgloss.Color("#38BDF8"))
	styles.Blurred.Title = styles.Blurred.Title.Foreground(lipgloss.Color("#64748B"))
	styles.Focused.Description = styles.Focused.Description.Foreground(lipgloss.Color("#CBD5E1"))
	styles.Blurred.Description = styles.Blurred.Description.Foreground(lipgloss.Color("#64748B"))
	styles.Focused.Card = styles.Focused.Card.BorderStyle(lipgloss.RoundedBorder()).BorderForeground(lipgloss.Color("#38BDF8")).Padding(0, 1)
	styles.Blurred.Card = styles.Blurred.Card.BorderStyle(lipgloss.RoundedBorder()).BorderForeground(lipgloss.Color("#334155")).Padding(0, 1)
	styles.Focused.SelectSelector = styles.Focused.SelectSelector.Foreground(lipgloss.Color("#22D3EE")).Bold(true)
	styles.Focused.MultiSelectSelector = styles.Focused.MultiSelectSelector.Foreground(lipgloss.Color("#22D3EE")).Bold(true)
	styles.Focused.SelectedPrefix = styles.Focused.SelectedPrefix.Foreground(lipgloss.Color("#22C55E")).Bold(true)
	styles.Focused.UnselectedPrefix = styles.Focused.UnselectedPrefix.Foreground(lipgloss.Color("#64748B"))
	styles.Focused.TextInput.Prompt = styles.Focused.TextInput.Prompt.Foreground(lipgloss.Color("#22D3EE"))
	styles.Focused.TextInput.Cursor = styles.Focused.TextInput.Cursor.Foreground(lipgloss.Color("#22D3EE"))
	styles.Focused.TextInput.CursorText = styles.Focused.TextInput.CursorText.Foreground(lipgloss.Color("#E2E8F0"))
	styles.Focused.TextInput.Placeholder = styles.Focused.TextInput.Placeholder.Foreground(lipgloss.Color("#64748B"))
	styles.Focused.NoteTitle = styles.Focused.NoteTitle.Bold(true).Foreground(lipgloss.Color("#F8FAFC"))
	styles.Focused.Next = styles.Focused.Next.Foreground(lipgloss.Color("#22D3EE")).Bold(true)
	styles.Focused.FocusedButton = styles.Focused.FocusedButton.Foreground(lipgloss.Color("#020617")).Background(lipgloss.Color("#22D3EE")).Bold(true).Padding(0, 1)
	styles.Focused.BlurredButton = styles.Focused.BlurredButton.Foreground(lipgloss.Color("#CBD5E1")).Background(lipgloss.Color("#1E293B")).Padding(0, 1)
	return styles
}

func authModeDescription() string {
	return "Use 'none' to disable inbound auth, or 'bearer_static' to require configured client tokens."
}

func listenerTimeoutsDescription() string {
	return "Optional HTTP server timeouts. Leave them blank to use Go's zero-value defaults except for read header timeout."
}

func providerTypeDescription() string {
	return "Choose the upstream adapter type. 'openai-compatible' is for OpenAI-style APIs hosted elsewhere. 'zenmux' targets ZenMux (defaults to https://zenmux.ai/api/v1). 'openrouter' targets OpenRouter (defaults to https://openrouter.ai/api/v1). 'opencode-zen' and 'opencode-go' target the OpenCode Zen and Go services with per-model protocol selection. 'github-copilot' references a saved device-flow login, defaults to chat, and supports per-model Responses and Messages opt-ins (mock-verified)."
}

func modelProtocolDescription(providerType string) string {
	if providerType == "opencode-go" {
		return "Upstream protocol for this model on OpenCode Go: 'chat' serves chat, 'responses' serves responses, 'messages' serves chat, responses and native messages. The service, not the URL, selects behavior."
	}
	return "Upstream protocol for this model: 'chat' serves chat, 'responses' serves responses, 'messages' serves chat, responses and native messages, 'gemini' serves chat and responses via translation. The service, not the URL, selects behavior."
}

func openCodeBaseURLDescription(providerType string) string {
	var serviceURL string
	switch providerType {
	case "opencode-go":
		serviceURL = "https://opencode.ai/zen/go/v1"
	default:
		serviceURL = "https://opencode.ai/zen/v1"
	}
	return "Optional transport override only; the default is " + serviceURL + ". An override never changes service selection, auth, or header behavior. Leave blank to use the default."
}

func zenMuxBaseURLDescription() string {
	return "Optional transport override only; the default is https://zenmux.ai/api/v1. Leave blank to use the default."
}

func openRouterBaseURLDescription() string {
	return "Optional transport override only; the default is https://openrouter.ai/api/v1. Leave blank to use the default."
}

func credentialStorageDescription() string {
	return "Store credentials in the secrets file, reference an env(\"VAR\") expression, or inline the value directly in config."
}

func capabilitySelectionDescription(providerType string) string {
	return "Select the proxy-visible operations this model should advertise for the " + providerType + " provider."
}

func allowedModelsDescription() string {
	return "Optional. Leave empty to allow all proxy-visible models. Direct entries look like provider/model; aliases look like alias/name."
}

func aliasTargetsDescription() string {
	return "Choose the concrete provider/model targets this alias can route to."
}

func aliasAlgorithmDescription() string {
	return "Round robin rotates evenly; least connections prefers the currently least-busy target."
}

func providerNameDescription() string {
	return "Lowercase provider identifier. Starts with [a-z0-9]; remaining chars must be [a-z0-9._-]. No spaces or '/'."
}

func providerDisplayNameDescription() string {
	return "Optional. Human-friendly label shown in listings and metrics. Defaults to the provider name."
}

func validateProviderName(value string) error {
	if strings.TrimSpace(value) == "" {
		return errors.New("value is required")
	}
	if !config.IsLowercaseName(strings.TrimSpace(value)) {
		return errors.New("name must start with [a-z0-9]; remaining chars must be [a-z0-9._-]; no spaces or '/'")
	}
	return nil
}

func aliasNameDescription() string {
	return "Lowercase alias identifier. Starts with [a-z0-9]; remaining chars must be [a-z0-9._-]. No spaces or '/'."
}

func validateAliasName(value string) error {
	if strings.TrimSpace(value) == "" {
		return errors.New("value is required")
	}
	if !config.IsLowercaseName(strings.TrimSpace(value)) {
		return errors.New("name must start with [a-z0-9]; remaining chars must be [a-z0-9._-]; no spaces or '/'")
	}
	return nil
}

func modelNameDescription() string {
	return "Model identifier as exposed by the proxy. Each '/'-separated segment starts with [a-z0-9]; remaining chars must be [a-z0-9._-]. No spaces."
}

func validateModelName(value string) error {
	if strings.TrimSpace(value) == "" {
		return errors.New("value is required")
	}
	if !config.IsLowercaseModelName(strings.TrimSpace(value)) {
		return errors.New("each '/'-separated segment must start with [a-z0-9]; remaining chars must be [a-z0-9._-]; no spaces")
	}
	return nil
}

func durationDescription(fieldLabel string) string {
	return fieldLabel + " as a Go duration (e.g. 30s, 2m, 1h). Must not be negative. Leave blank for zero / unset."
}

func validateDuration(value string) error {
	trimmed := strings.TrimSpace(value)
	if trimmed == "" {
		return nil
	}
	d, err := time.ParseDuration(trimmed)
	if err != nil {
		return errors.New("invalid duration (use forms like 30s, 2m, 1h)")
	}
	if d < 0 {
		return errors.New("duration must not be negative")
	}
	return nil
}

func validateOptionalPositiveDuration(value string) error {
	trimmed := strings.TrimSpace(value)
	if trimmed == "" {
		return nil
	}
	d, err := time.ParseDuration(trimmed)
	if err != nil {
		return errors.New("invalid duration (use forms like 30s, 2m, 1h)")
	}
	if d <= 0 {
		return errors.New("duration must be greater than zero")
	}
	return nil
}

func upstreamHeaderTimeoutDescription() string {
	return "Optional Go duration for waiting on upstream response headers. Leave blank to inherit the root value or 90s default. Does not limit streaming bodies after headers arrive."
}

func validateOptionalUserAgent(value string) error {
	trimmed := strings.TrimSpace(value)
	if trimmed == "" {
		return nil
	}
	if len(trimmed) > 256 {
		return errors.New("user agent must be 1-256 characters")
	}
	for i := 0; i < len(trimmed); i++ {
		if trimmed[i] < 0x20 || trimmed[i] > 0x7e {
			return errors.New("user agent must be printable ASCII without newlines")
		}
	}
	return nil
}

func userAgentDescription() string {
	return "Optional upstream User-Agent override. Leave blank to send aiproxy/<version>."
}

func forwardUserAgentDescription() string {
	return "Forward the inbound caller User-Agent upstream instead of aiproxy/<version>. An explicit user_agent override still takes precedence."
}

func allowInsecureBaseURLDescription() string {
	return "Accept a non-loopback plain-HTTP (non-HTTPS) base_url. Credentials and payloads travel in cleartext; use only for trusted in-cluster or otherwise protected networks."
}

func isPlainHTTPBaseURL(raw string) bool {
	u, err := url.Parse(strings.TrimSpace(raw))
	return err == nil && u.Scheme == "http" && u.Host != ""
}

func forwardHeadersDescription() string {
	return "Inbound header names forwarded upstream verbatim. Proxy-managed headers (authorization, cookies, content headers, hop-by-hop) are rejected; headers the adapter already sets keep the adapter value."
}

func parseForwardHeadersCSV(value string) []string {
	var out []string
	for _, part := range strings.Split(value, ",") {
		trimmed := strings.TrimSpace(part)
		if trimmed != "" {
			out = append(out, trimmed)
		}
	}
	return out
}

func validateForwardHeadersCSV(value string) error {
	return config.ValidateForwardHeaders(parseForwardHeadersCSV(value), "forward_headers")
}

func rateLimitRPMDescription() string {
	return "Positive integer requests-per-minute limit applied per authenticated client."
}

func rateLimitBurstDescription() string {
	return "Positive integer burst size. Leave blank to default to the requests-per-minute value."
}

func validatePositiveInt(value string) error {
	trimmed := strings.TrimSpace(value)
	if trimmed == "" {
		return nil
	}
	n, err := strconv.Atoi(trimmed)
	if err != nil || n <= 0 {
		return errors.New("must be a positive integer")
	}
	return nil
}

func validateRequiredPositiveInt(value string) error {
	if strings.TrimSpace(value) == "" {
		return errors.New("value is required")
	}
	return validatePositiveInt(value)
}

func envExpressionShapeDescription() string {
	return `Use either a literal value or an env("VAR") expression, e.g. env("OPENAI_API_KEY"). The expression is inlined before HCL parsing.`
}

func validateEnvOrLiteral(value string) error {
	trimmed := strings.TrimSpace(value)
	if trimmed == "" {
		return errors.New("value is required")
	}
	if strings.HasPrefix(trimmed, "env(") && !envExprPattern.MatchString(trimmed) {
		return errors.New(`env expression must match env("VAR"); literal text is allowed otherwise`)
	}
	return nil
}

func upstreamModelDescription() string {
	return "Optional. Leave empty to use the same name for the upstream request."
}

func clientTokenDescription() string {
	return "Use a literal token or an env(\"VAR\") expression that resolves before HCL parsing."
}

func apiKeyEnvExpressionDescription() string {
	return "Example: env(\"OPENAI_API_KEY\"). The expression is inlined before HCL parsing."
}

func apiKeyValueDescription() string {
	return "This value will be written as entered. Prefer a secrets file or env expression when possible."
}

func providerHealthRedisDescription() string {
	return "Optional. Leave empty to keep provider health state local to this process only."
}

func providerHealthCooldownDescription() string {
	return "How long a provider stays marked unhealthy after a transient failure."
}

func providerHealthKeyPrefixDescription() string {
	return "Redis key namespace for shared provider health state."
}

func loggingLevelDescription() string {
	return "Choose the minimum severity written to the application logs."
}

func (p *promptSession) ask(label, def string) (string, error) {
	if p.interactiveTUI {
		value := def
		field := huh.NewInput().Title(label).Value(&value)
		if err := p.runHuhField(field); err != nil {
			return "", err
		}
		return strings.TrimSpace(value), nil
	}
	prompt := label
	if def != "" {
		prompt += " [" + def + "]"
	}
	_, _ = fmt.Fprintf(p.out, "%s: ", prompt)
	line, err := p.in.ReadString('\n')
	if err != nil {
		if errors.Is(err, io.EOF) {
			if trimmed := strings.TrimSpace(line); trimmed != "" {
				return trimmed, nil
			}
			return "", fmt.Errorf("%s: unexpected end of input", label)
		}
		return "", err
	}
	line = strings.TrimSpace(line)
	if line == "" {
		return def, nil
	}
	return line, nil
}

func (p *promptSession) askRequired(label, def string) (string, error) {
	return p.askValidated(label, def, validateNonEmpty)
}

func validateNonEmpty(value string) error {
	if strings.TrimSpace(value) == "" {
		return errors.New("value is required")
	}
	return nil
}

func (p *promptSession) askValidated(label, def string, validate func(string) error) (string, error) {
	if p.interactiveTUI {
		value := def
		field := huh.NewInput().Title(label).Value(&value).Validate(validate)
		if err := p.runHuhField(field); err != nil {
			return "", err
		}
		return strings.TrimSpace(value), nil
	}
	for {
		value, err := p.ask(label, def)
		if err != nil {
			return "", err
		}
		if err := validate(strings.TrimSpace(value)); err != nil {
			_, _ = fmt.Fprintln(p.out, strings.ToUpper(err.Error()[:1])+err.Error()[1:]+".")
			continue
		}
		return value, nil
	}
}

func (p *promptSession) askYesNo(label string, def bool) (bool, error) {
	if p.interactiveTUI {
		value := def
		field := huh.NewConfirm().Title(label).Value(&value)
		if err := p.runHuhField(field); err != nil {
			return false, err
		}
		return value, nil
	}
	defaultValue := "y/N"
	if def {
		defaultValue = "Y/n"
	}
	for {
		value, err := p.ask(label+" (y/n)", defaultValue)
		if err != nil {
			return false, err
		}
		switch strings.ToLower(strings.TrimSpace(value)) {
		case "y", "yes":
			return true, nil
		case "n", "no":
			return false, nil
		case "y/n", "Y/n":
			return def, nil
		case "", "y/N":
			return def, nil
		}
		_, _ = fmt.Fprintln(p.out, "Enter y or n.")
	}
}

func (p *promptSession) askChoice(label string, options []string, def string) (string, error) {
	return p.askChoiceWithDescription(label, "", options, def)
}

func (p *promptSession) askChoiceWithDescription(label, description string, options []string, def string) (string, error) {
	if len(options) == 0 {
		return "", fmt.Errorf("%s: no options available", label)
	}
	if p.interactiveTUI {
		value := def
		if !containsName(options, value) {
			value = options[0]
		}
		field := huh.NewSelect[string]().Title(label).Options(huh.NewOptions(options...)...).Value(&value)
		if description != "" {
			field.Description(description)
		}
		if len(options) > 7 {
			field.Filtering(true).Height(8)
		}
		if err := p.runHuhField(field); err != nil {
			return "", err
		}
		return value, nil
	}
	if description != "" {
		_, _ = fmt.Fprintln(p.out, description)
	}
	for i, option := range options {
		_, _ = fmt.Fprintf(p.out, "%d. %s\n", i+1, option)
	}
	for {
		value, err := p.ask(label, def)
		if err != nil {
			return "", err
		}
		for _, option := range options {
			if value == option {
				return option, nil
			}
		}
		idx, err := strconv.Atoi(value)
		if err == nil && idx >= 1 && idx <= len(options) {
			return options[idx-1], nil
		}
		_, _ = fmt.Fprintln(p.out, "Choose one of the listed values or numbers.")
	}
}

func (p *promptSession) askMultiChoice(label string, options, def []string) ([]string, error) {
	return p.askMultiChoiceWithDescription(label, "", options, def)
}

func (p *promptSession) askMultiChoiceWithDescription(label, description string, options, def []string) ([]string, error) {
	if len(options) == 0 {
		return nil, fmt.Errorf("%s: no options available", label)
	}
	if p.interactiveTUI {
		selected := append([]string(nil), sanitizeSelectedOptions(options, def)...)
		promptOptions := make([]huh.Option[string], 0, len(options))
		selectedSet := make(map[string]bool, len(selected))
		for _, item := range selected {
			selectedSet[item] = true
		}
		for _, option := range options {
			promptOptions = append(promptOptions, huh.NewOption(option, option).Selected(selectedSet[option]))
		}
		field := huh.NewMultiSelect[string]().Title(label).Options(promptOptions...).Value(&selected)
		if description != "" {
			field.Description(description)
		}
		if len(options) > 7 {
			field.Filtering(true).Height(8)
		}
		if err := p.runHuhField(field); err != nil {
			return nil, err
		}
		return sanitizeSelectedOptions(options, selected), nil
	}
	if description != "" {
		_, _ = fmt.Fprintln(p.out, description)
	}
	for i, option := range options {
		marker := " "
		if containsName(def, option) {
			marker = "*"
		}
		_, _ = fmt.Fprintf(p.out, "%d. [%s] %s\n", i+1, marker, option)
	}
	for {
		value, err := p.ask(label+" (comma-separated names or numbers)", strings.Join(def, ","))
		if err != nil {
			return nil, err
		}
		parsed, perr := parseMultiChoiceValue(label, options, value)
		if perr != nil {
			_, _ = fmt.Fprintln(p.out, perr.Error()+".")
			continue
		}
		return parsed, nil
	}
}

func (p *promptSession) askAliasTargets(label string, options []string, def []aliasTargetInput) ([]aliasTargetInput, error) {
	if len(options) == 0 {
		return nil, errors.New("alias targets: no options available")
	}
	if p.interactiveTUI {
		selected := aliasTargetSpecs(def)
		promptOptions := make([]huh.Option[string], 0, len(options))
		selectedSet := make(map[string]bool, len(selected))
		for _, item := range selected {
			selectedSet[item] = true
		}
		for _, option := range options {
			promptOptions = append(promptOptions, huh.NewOption(option, option).Selected(selectedSet[option]))
		}
		field := huh.NewMultiSelect[string]().
			Title(label).
			Description(aliasTargetsDescription()).
			Options(promptOptions...).
			Value(&selected).
			Validate(func(value []string) error {
				if len(value) == 0 {
					return errors.New("select at least one target")
				}
				return nil
			})
		if len(options) > 7 {
			field.Filtering(true).Height(8)
		}
		if err := p.runHuhField(field); err != nil {
			return nil, err
		}
		return buildAliasTargetsFromOptions(sanitizeSelectedOptions(options, selected))
	}
	if len(def) > 0 {
		keepTargets, err := p.askYesNo("Keep existing targets", true)
		if err != nil {
			return nil, err
		}
		if keepTargets {
			return append([]aliasTargetInput(nil), def...), nil
		}
	}
	selected, err := p.askMultiChoiceWithDescription(label, aliasTargetsDescription(), options, aliasTargetSpecs(def))
	if err != nil {
		return nil, err
	}
	if len(selected) == 0 {
		return nil, errors.New("select at least one target")
	}
	return buildAliasTargetsFromOptions(selected)
}

func (p *promptSession) askCSV(label, def string) ([]string, error) {
	value, err := p.ask(label, def)
	if err != nil {
		return nil, err
	}
	if strings.TrimSpace(value) == "" {
		return nil, nil
	}
	parts := strings.Split(value, ",")
	out := make([]string, 0, len(parts))
	for _, part := range parts {
		part = strings.TrimSpace(part)
		if part != "" {
			out = append(out, part)
		}
	}
	return out, nil
}

func defaultProviderEnvExpression(providerType string) string {
	switch providerType {
	case "anthropic":
		return `env("ANTHROPIC_API_KEY")`
	case "gemini":
		return `env("GEMINI_API_KEY")`
	case "opencode-zen":
		return `env("OPENCODE_ZEN_API_KEY")`
	case "opencode-go":
		return `env("OPENCODE_GO_API_KEY")`
	case "zenmux":
		return `env("ZENMUX_API_KEY")`
	case "openrouter":
		return `env("OPENROUTER_API_KEY")`
	default:
		return `env("OPENAI_API_KEY")`
	}
}

func defaultCapabilities(providerType string) []string {
	capabilities := supportedCapabilities(providerType)
	if len(capabilities) == 0 {
		return nil
	}
	switch providerType {
	case "anthropic":
		return capabilities
	case "gemini":
		return capabilities
	case "opencode-zen", "opencode-go":
		return capabilities
	case "github-copilot":
		return capabilities[:1]
	default:
		return capabilities[:2]
	}
}

func supportedCapabilities(providerType string) []string {
	switch providerType {
	case "openai", "openai-compatible", "zenmux", "openrouter":
		return []string{"chat", "responses", "embeddings", "images", "audio_transcriptions", "audio_speech"}
	case "anthropic":
		return []string{"chat", "responses", "messages"}
	case "gemini":
		return []string{"chat", "responses", "embeddings"}
	case "opencode-zen", "opencode-go":
		return []string{"chat", "responses", "messages"}
	case "github-copilot":
		return []string{"chat", "responses", "messages"}
	default:
		return nil
	}
}

func copilotBaseURLDescription() string {
	return "Optional transport override only; the default is https://api.githubcopilot.com. An override never changes auth or header behavior. Leave blank to use the default."
}

func copilotCredentialDescription() string {
	return "Reference a saved GitHub Copilot login created with `aiproxy login github-copilot --client-id <id> --credential <name>`. No OAuth networking runs here and no tokens are displayed; restart or SIGHUP after login to activate."
}

func promptCopilotCredentialInteractive(prompts *promptSession, defaults providerInput, providerName string) (providerCredentialInput, error) {
	nameDefault := defaults.Credential.CopilotName
	if nameDefault == "" {
		nameDefault = providerName
	}
	pathDefault := defaults.Credential.CopilotPath
	if pathDefault == "" {
		pathDefault = defaultSecretsPath()
	}
	_, _ = fmt.Fprintln(prompts.out, copilotCredentialDescription())
	name := nameDefault
	path := pathDefault
	if err := prompts.runHuhForm(
		huh.NewGroup(
			huh.NewInput().Title("Copilot credential name").Description("Saved login name from `aiproxy login github-copilot`").Value(&name).Validate(validateCopilotCredentialNameHuh),
			huh.NewInput().Title("Credential file path").Description("Secrets file path locating the copilot-<name>.json sidecar").Value(&path).Validate(huh.ValidateNotEmpty()),
		).Title("GitHub Copilot Login"),
	); err != nil {
		return providerCredentialInput{}, err
	}
	name = strings.TrimSpace(name)
	path = strings.TrimSpace(path)
	if err := validateCopilotCredentialName(name); err != nil {
		return providerCredentialInput{}, err
	}
	if path == "" {
		path = defaultSecretsPath()
	}
	return providerCredentialInput{Mode: "credential_ref", CopilotPath: path, CopilotName: name}, nil
}

func promptCopilotCredentialLineOriented(prompts *promptSession, defaults providerInput, providerName string) (providerCredentialInput, error) {
	_, _ = fmt.Fprintln(prompts.out, copilotCredentialDescription())
	nameDefault := defaults.Credential.CopilotName
	if nameDefault == "" {
		nameDefault = providerName
	}
	name, err := prompts.askValidated("Copilot credential name", nameDefault, validateCopilotCredentialName)
	if err != nil {
		return providerCredentialInput{}, err
	}
	pathDefault := defaults.Credential.CopilotPath
	if pathDefault == "" {
		pathDefault = defaultSecretsPath()
	}
	path, err := prompts.askRequired("Credential file path", pathDefault)
	if err != nil {
		return providerCredentialInput{}, err
	}
	return providerCredentialInput{Mode: "credential_ref", CopilotPath: path, CopilotName: name}, nil
}

func validateCopilotCredentialNameHuh(value string) error {
	return validateCopilotCredentialName(value)
}

func sanitizeSelectedOptions(options, selected []string) []string {
	selectedSet := make(map[string]bool, len(selected))
	for _, item := range selected {
		selectedSet[item] = true
	}
	out := make([]string, 0, len(selectedSet))
	for _, option := range options {
		if selectedSet[option] {
			out = append(out, option)
		}
	}
	return out
}

func parseMultiChoiceValue(label string, options []string, value string) ([]string, error) {
	if strings.TrimSpace(value) == "" {
		return nil, nil
	}
	allowed := make(map[string]bool, len(options))
	for _, option := range options {
		allowed[option] = true
	}
	parts := strings.Split(value, ",")
	selected := make([]string, 0, len(parts))
	seen := make(map[string]bool)
	for _, part := range parts {
		part = strings.TrimSpace(part)
		if part == "" {
			continue
		}
		if idx, err := strconv.Atoi(part); err == nil {
			if idx < 1 || idx > len(options) {
				return nil, fmt.Errorf("%s: option %d is out of range", label, idx)
			}
			part = options[idx-1]
		}
		if !allowed[part] {
			return nil, fmt.Errorf("%s: invalid option %q", label, part)
		}
		if !seen[part] {
			selected = append(selected, part)
			seen[part] = true
		}
	}
	return selected, nil
}

func aliasTargetSpecs(targets []aliasTargetInput) []string {
	out := make([]string, 0, len(targets))
	for _, target := range targets {
		if target.Provider == "" || target.Model == "" {
			continue
		}
		out = append(out, target.Provider+"/"+target.Model)
	}
	return out
}

func providerModelNames(models []providerModelInput) []string {
	names := make([]string, 0, len(models))
	for _, model := range models {
		names = append(names, model.Name)
	}
	return names
}

func findProviderModel(models []providerModelInput, name string) *providerModelInput {
	for _, model := range models {
		if model.Name == name {
			copyModel := model
			return &copyModel
		}
	}
	return nil
}

func upsertProviderModel(models []providerModelInput, model providerModelInput, replaceName string) ([]providerModelInput, error) {
	if model.Name == "" {
		return models, errors.New("model name is required")
	}
	updated := append([]providerModelInput(nil), models...)
	replaceIdx := -1
	for i, item := range updated {
		if item.Name == replaceName {
			replaceIdx = i
		}
		if item.Name == model.Name && item.Name != replaceName {
			return models, fmt.Errorf("model %q already exists", model.Name)
		}
	}
	if replaceName == "" {
		updated = append(updated, model)
		return updated, nil
	}
	if replaceIdx == -1 {
		return models, fmt.Errorf("model %q not found", replaceName)
	}
	updated[replaceIdx] = model
	return updated, nil
}

func removeProviderModel(models []providerModelInput, name string) []providerModelInput {
	updated := make([]providerModelInput, 0, len(models))
	for _, model := range models {
		if model.Name != name {
			updated = append(updated, model)
		}
	}
	return updated
}

func authClientNames(clients []authClientInput) []string {
	names := make([]string, 0, len(clients))
	for _, client := range clients {
		names = append(names, client.Name)
	}
	return names
}

func findAuthClient(clients []authClientInput, name string) *authClientInput {
	for _, client := range clients {
		if client.Name == name {
			copyClient := client
			return &copyClient
		}
	}
	return nil
}

func upsertAuthClient(clients []authClientInput, client authClientInput, replaceName string) ([]authClientInput, error) {
	if client.Name == "" {
		return clients, errors.New("client name is required")
	}
	updated := append([]authClientInput(nil), clients...)
	replaceIdx := -1
	for i, item := range updated {
		if item.Name == replaceName {
			replaceIdx = i
		}
		if item.Name == client.Name && item.Name != replaceName {
			return clients, fmt.Errorf("client %q already exists", client.Name)
		}
	}
	if replaceName == "" {
		updated = append(updated, client)
		return updated, nil
	}
	if replaceIdx == -1 {
		return clients, fmt.Errorf("client %q not found", replaceName)
	}
	updated[replaceIdx] = client
	return updated, nil
}

func removeAuthClient(clients []authClientInput, name string) []authClientInput {
	updated := make([]authClientInput, 0, len(clients))
	for _, client := range clients {
		if client.Name != name {
			updated = append(updated, client)
		}
	}
	return updated
}

func existingListenerInput(blocks []topLevelBlock) *listenerInput {
	block := findBlock(blocks, func(block topLevelBlock) bool { return block.Type == "listener" })
	if block == nil {
		return nil
	}
	parsed, src, err := parseBlockSyntax(block.Text)
	if err != nil {
		return nil
	}
	input := &listenerInput{}
	if len(parsed.Labels) >= 2 {
		input.Name = parsed.Labels[1]
	}
	input.Address = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "address"))
	if timeouts := findNestedBlock(parsed.Body, "timeouts"); timeouts != nil {
		input.ReadHeader = parseLiteralOrExpression(attributeExpr(src, timeouts.Body, "read_header"))
		input.Idle = parseLiteralOrExpression(attributeExpr(src, timeouts.Body, "idle"))
		input.Write = parseLiteralOrExpression(attributeExpr(src, timeouts.Body, "write"))
	}
	return input
}

func existingAuthInput(blocks []topLevelBlock) *authInput {
	block := findBlock(blocks, func(block topLevelBlock) bool { return block.Type == "auth" })
	if block == nil {
		return nil
	}
	parsed, src, err := parseBlockSyntax(block.Text)
	if err != nil {
		return nil
	}
	input := &authInput{}
	if len(parsed.Labels) >= 1 {
		input.Name = parsed.Labels[0]
	}
	input.Mode = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "mode"))
	if rateLimit := findNestedBlock(parsed.Body, "rate_limit"); rateLimit != nil {
		input.RateLimit = &authRateLimitInput{
			RequestsPerMinute: strings.TrimSpace(attributeExpr(src, rateLimit.Body, "requests_per_minute")),
			Burst:             strings.TrimSpace(attributeExpr(src, rateLimit.Body, "burst")),
		}
	}
	for _, clientBlock := range findNestedBlocks(parsed.Body, "client") {
		client := authClientInput{}
		if len(clientBlock.Labels) >= 1 {
			client.Name = clientBlock.Labels[0]
		}
		client.Token = parseLiteralOrExpression(attributeExpr(src, clientBlock.Body, "token"))
		client.Tenant = parseLiteralOrExpression(attributeExpr(src, clientBlock.Body, "tenant"))
		client.AllowedModels = parseQuotedListExpr(attributeExpr(src, clientBlock.Body, "allowed_models"))
		client.AllowedModelPassthroughsExpr = attributeExpr(src, clientBlock.Body, "allowed_model_passthroughs")
		if clientBlock.Body.Attributes["allowed_model_passthroughs"] != nil && client.AllowedModelPassthroughsExpr == "" {
			return nil
		}
		input.Clients = append(input.Clients, client)
	}
	return input
}

func preserveAuthModelPassthroughGrants(existing *authInput, input *authInput) error {
	if existing == nil {
		return nil
	}
	for _, old := range existing.Clients {
		if old.AllowedModelPassthroughsExpr == "" {
			continue
		}
		preserved := false
		if input.Mode == "bearer_static" {
			for i := range input.Clients {
				if input.Clients[i].Name == old.Name {
					input.Clients[i].AllowedModelPassthroughsExpr = old.AllowedModelPassthroughsExpr
					preserved = true
					break
				}
			}
		}
		if !preserved {
			return fmt.Errorf("cannot preserve allowed_model_passthroughs for client %q; edit the static config file", old.Name)
		}
	}
	return nil
}

func existingProviderInput(blocks []topLevelBlock, name string) *providerInput {
	if name == "" {
		return nil
	}
	block := findBlock(blocks, func(block topLevelBlock) bool {
		return block.Type == "provider" && len(block.Labels) >= 2 && block.Labels[1] == name
	})
	if block == nil {
		return nil
	}
	parsed, src, err := parseBlockSyntax(block.Text)
	if err != nil {
		return nil
	}
	input := &providerInput{}
	if len(parsed.Labels) >= 2 {
		input.ProviderType = parsed.Labels[0]
		input.Name = parsed.Labels[1]
	}
	input.DisplayName = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "display_name"))
	input.Extends = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "extends"))
	input.BaseURL = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "base_url"))
	input.TLSClientHello = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "tls_client_hello"))
	input.TLSClientHelloSpecFile = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "tls_client_hello_spec_file"))
	input.HasTLSClientHello = parsed.Body.Attributes["tls_client_hello"] != nil
	input.HasTLSClientHelloSpecFile = parsed.Body.Attributes["tls_client_hello_spec_file"] != nil
	input.UpstreamHeaderTimeout = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "upstream_header_timeout"))
	input.UserAgent = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "user_agent"))
	if fwdExpr := parseLiteralOrExpression(attributeExpr(src, parsed.Body, "forward_user_agent")); fwdExpr != "" {
		boolVal := fwdExpr == "true" || fwdExpr == "1"
		input.ForwardUserAgent = boolVal
	}
	input.ForwardHeaders = parseQuotedListExpr(attributeExpr(src, parsed.Body, "forward_headers"))
	input.UpstreamHeadersExpr = attributeExpr(src, parsed.Body, "upstream_headers")
	input.ForwardAuthorization = parseBoolExpr(attributeExpr(src, parsed.Body, "forward_authorization"), false)
	input.AllowInsecureBaseURL = parseBoolExpr(attributeExpr(src, parsed.Body, "allow_insecure_base_url"), false)
	input.DeferredTransportBlock = nestedBlockSource(src, parsed.Body, "deferred_transport")
	input.DeferredReceiverBlock = nestedBlockSource(src, parsed.Body, "deferred_receiver")
	for _, rule := range findNestedBlocks(parsed.Body, "model_passthrough") {
		source := syntaxBlockSource(src, rule)
		if source == "" {
			return nil
		}
		input.ModelPassthroughBlocks = append(input.ModelPassthroughBlocks, source)
	}
	input.EncryptedReasoning, err = configedit.ReadEncryptedReasoning(block.Text, configedit.EncryptedReasoningScope{Provider: name})
	if err != nil {
		return nil
	}
	if enabledExpr := parseLiteralOrExpression(attributeExpr(src, parsed.Body, "enabled")); enabledExpr != "" {
		boolVal := enabledExpr == "true" || enabledExpr == "1"
		input.Enabled = &boolVal
	}
	if credentialRef := findNestedBlock(parsed.Body, "credential_ref"); credentialRef != nil {
		input.Credential.Mode = "credential_ref"
		input.Credential.CopilotPath = parseLiteralOrExpression(attributeExpr(src, credentialRef.Body, "path"))
		if input.Credential.CopilotPath == "" {
			input.Credential.CopilotPath = defaultSecretsPath()
		}
		input.Credential.CopilotName = parseLiteralOrExpression(attributeExpr(src, credentialRef.Body, "name"))
	} else if apiKeyRef := findNestedBlock(parsed.Body, "api_key_ref"); apiKeyRef != nil {
		input.Credential.Mode = "secrets_file"
		input.Credential.SecretsPath = parseLiteralOrExpression(attributeExpr(src, apiKeyRef.Body, "path"))
		if input.Credential.SecretsPath == "" {
			input.Credential.SecretsPath = defaultSecretsPath()
		}
		input.Credential.SecretsKey = parseLiteralOrExpression(attributeExpr(src, apiKeyRef.Body, "key"))
	} else {
		apiKeyExpr := parseLiteralOrExpression(attributeExpr(src, parsed.Body, "api_key"))
		if envExprPattern.MatchString(apiKeyExpr) {
			input.Credential.Mode = "env_expression"
		} else if apiKeyExpr != "" {
			input.Credential.Mode = "inline"
		}
		input.Credential.APIKeyValue = apiKeyExpr // pragma: allowlist secret
	}
	for _, modelBlock := range findNestedBlocks(parsed.Body, "model") {
		model := providerModelInput{}
		if len(modelBlock.Labels) >= 1 {
			model.Name = modelBlock.Labels[0]
		}
		model.DisplayName = parseLiteralOrExpression(attributeExpr(src, modelBlock.Body, "display_name"))
		model.UpstreamName = parseLiteralOrExpression(attributeExpr(src, modelBlock.Body, "upstream_name"))
		model.Protocol = parseLiteralOrExpression(attributeExpr(src, modelBlock.Body, "protocol"))
		model.Capabilities = parseQuotedListExpr(attributeExpr(src, modelBlock.Body, "capabilities"))
		model.Pricing = parseModelPricingInput(src, modelBlock)
		model.UpstreamHeadersExpr = attributeExpr(src, modelBlock.Body, "upstream_headers")
		model.DeferredTransportBlock = nestedBlockSource(src, modelBlock.Body, "deferred_transport")
		if policy := nestedBlockSource(src, modelBlock.Body, "encrypted_reasoning"); policy != "" {
			model.EncryptedReasoning, err = configedit.ParseEncryptedReasoningBlock(policy)
			if err != nil {
				return nil
			}
		}
		input.Models = append(input.Models, model)
	}
	if hcBlock := findNestedBlock(parsed.Body, "healthcheck"); hcBlock != nil {
		input.Healthcheck = parseProviderHealthcheckInput(src, hcBlock)
	}
	return input
}

func parseModelPricingInput(src []byte, modelBlock *hclsyntax.Block) *providerModelPricingInput {
	pricingBlock := findNestedBlock(modelBlock.Body, "pricing")
	if pricingBlock == nil {
		return nil
	}
	input := &providerModelPricingInput{}
	input.InputPerMillion = parseLiteralOrExpression(attributeExpr(src, pricingBlock.Body, "input_per_million"))
	input.OutputPerMillion = parseLiteralOrExpression(attributeExpr(src, pricingBlock.Body, "output_per_million"))
	input.CachedPerMillion = parseLiteralOrExpression(attributeExpr(src, pricingBlock.Body, "cached_per_million"))
	input.CacheWritePerMillion = parseLiteralOrExpression(attributeExpr(src, pricingBlock.Body, "cache_write_per_million"))
	if input.InputPerMillion == "" && input.OutputPerMillion == "" && input.CachedPerMillion == "" && input.CacheWritePerMillion == "" {
		return nil
	}
	return input
}

func parseProviderHealthcheckInput(src []byte, block *hclsyntax.Block) *providerHealthcheckInput {
	if block == nil {
		return nil
	}
	input := &providerHealthcheckInput{}
	input.Path = parseLiteralOrExpression(attributeExpr(src, block.Body, "path"))
	input.Method = parseLiteralOrExpression(attributeExpr(src, block.Body, "method"))
	input.ExpectedStatus = parseLiteralOrExpression(attributeExpr(src, block.Body, "expected_status"))
	input.ExpectedBody = parseLiteralOrExpression(attributeExpr(src, block.Body, "expected_body"))
	input.Interval = parseLiteralOrExpression(attributeExpr(src, block.Body, "interval"))
	input.Timeout = parseLiteralOrExpression(attributeExpr(src, block.Body, "timeout"))
	input.FailureThreshold = parseLiteralOrExpression(attributeExpr(src, block.Body, "failure_threshold"))
	input.SuccessThreshold = parseLiteralOrExpression(attributeExpr(src, block.Body, "success_threshold"))
	if raw := strings.TrimSpace(attributeExpr(src, block.Body, "send_authorization")); raw != "" {
		value := parseBoolExpr(raw, false)
		if raw == "true" || raw == "false" {
			input.SendAuthorization = &value
		}
	}
	if input.Path == "" && input.Method == "" && input.ExpectedStatus == "" && input.ExpectedBody == "" &&
		input.Interval == "" && input.Timeout == "" && input.FailureThreshold == "" &&
		input.SuccessThreshold == "" && input.SendAuthorization == nil {
		return nil
	}
	return input
}

func eligibleBaseProviders(blocks []topLevelBlock) ([]string, map[string]string) {
	names := make([]string, 0, len(blocks))
	types := make(map[string]string)
	for _, block := range blocks {
		if block.Type != "provider" || len(block.Labels) < 2 {
			continue
		}
		input := existingProviderInput(blocks, block.Labels[1])
		if input == nil || input.Extends != "" || input.ProviderType == "" || (input.Enabled != nil && !*input.Enabled) ||
			(len(input.ModelPassthroughBlocks) != 0 && len(input.Models) == 0) {
			continue
		}
		names = append(names, input.Name)
		types[input.Name] = input.ProviderType
	}
	return names, types
}

func providerBaseChoices(options providerOptions, providerType, providerName, current string) []string {
	choices := []string{"none"}
	for _, name := range options.BaseProviderNames {
		if name == providerName || options.BaseProviderTypes[name] != providerType {
			continue
		}
		choices = append(choices, name)
	}
	if current != "" && !containsName(choices, current) {
		choices = append(choices, current)
	}
	return choices
}

func extendsDefault(choices []string, current string) string {
	if current != "" && containsName(choices, current) {
		return current
	}
	return "none"
}

func extendsFromChoice(choice string) string {
	if choice == "none" {
		return ""
	}
	return strings.TrimSpace(choice)
}

func validateProviderExtendsInput(blocks []topLevelBlock, input providerInput) error {
	if input.Extends == "" {
		return nil
	}
	baseName := tlsClientHelloInputValue(input.Extends)
	if baseName == input.Name {
		return fmt.Errorf("provider %q: extends cannot reference itself", input.Name)
	}
	base := existingProviderInput(blocks, baseName)
	if base == nil {
		return fmt.Errorf("provider %q: extends provider %q not found", input.Name, input.Extends)
	}
	if base.Extends != "" {
		return fmt.Errorf("provider %q: extends provider %q is also derived", input.Name, input.Extends)
	}
	if base.Enabled != nil && !*base.Enabled {
		return fmt.Errorf("provider %q: extends provider %q is disabled", input.Name, input.Extends)
	}
	if input.ProviderType != base.ProviderType {
		return fmt.Errorf("provider %q: type %q must match extends provider %q type %q", input.Name, input.ProviderType, input.Extends, base.ProviderType)
	}
	if len(base.ModelPassthroughBlocks) != 0 && len(base.Models) == 0 {
		return fmt.Errorf("provider %q: extends %q requires a base with at least one literal model", input.Name, baseName)
	}
	return nil
}

func existingAliasInput(blocks []topLevelBlock, name string) *aliasInput {
	if name == "" {
		return nil
	}
	block := findBlock(blocks, func(block topLevelBlock) bool {
		return block.Type == "alias" && len(block.Labels) >= 1 && block.Labels[0] == name
	})
	if block == nil {
		return nil
	}
	parsed, src, err := parseBlockSyntax(block.Text)
	if err != nil {
		return nil
	}
	input := &aliasInput{}
	if len(parsed.Labels) >= 1 {
		input.Name = parsed.Labels[0]
	}
	input.Algorithm = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "algorithm"))
	input.RetryStatusCodes = parseQuotedListExpr(attributeExpr(src, parsed.Body, "retry_status_codes"))
	input.UpstreamHeadersExpr = attributeExpr(src, parsed.Body, "upstream_headers")
	input.Providers = parseQuotedListExpr(attributeExpr(src, parsed.Body, "providers"))
	input.Model = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "model"))
	if affinityBlock := findNestedBlock(parsed.Body, "session_affinity"); affinityBlock != nil {
		input.SessionAffinity = &aliasSessionAffinityInput{
			Headers: normalizeAffinityHeaders(parseQuotedListExpr(attributeExpr(src, affinityBlock.Body, "headers"))),
		}
	}
	input.EncryptedReasoning, err = configedit.ReadEncryptedReasoning(block.Text, configedit.EncryptedReasoningScope{Alias: name})
	if err != nil {
		return nil
	}
	for _, targetBlock := range findNestedBlocks(parsed.Body, "target") {
		input.Targets = append(input.Targets, aliasTargetInput{
			Provider: parseLiteralOrExpression(attributeExpr(src, targetBlock.Body, "provider")),
			Model:    parseLiteralOrExpression(attributeExpr(src, targetBlock.Body, "model")),
		})
	}
	return input
}

func existingProviderHealthInput(blocks []topLevelBlock) *providerHealthInput {
	block := findBlock(blocks, func(block topLevelBlock) bool { return block.Type == "provider_health" })
	if block == nil {
		return nil
	}
	parsed, src, err := parseBlockSyntax(block.Text)
	if err != nil {
		return nil
	}
	return &providerHealthInput{
		RedisURL:  parseLiteralOrExpression(attributeExpr(src, parsed.Body, "redis_url")),
		KeyPrefix: parseLiteralOrExpression(attributeExpr(src, parsed.Body, "key_prefix")),
		Cooldown:  parseLiteralOrExpression(attributeExpr(src, parsed.Body, "cooldown")),
		CacheTTL:  parseLiteralOrExpression(attributeExpr(src, parsed.Body, "cache_ttl")),
	}
}

func existingLoggingInput(blocks []topLevelBlock) *loggingInput {
	block := findBlock(blocks, func(block topLevelBlock) bool { return block.Type == "logging" })
	if block == nil {
		return nil
	}
	parsed, src, err := parseBlockSyntax(block.Text)
	if err != nil {
		return nil
	}
	input := &loggingInput{Level: "info", AccessLog: true}
	input.Level = parseLiteralOrExpression(attributeExpr(src, parsed.Body, "level"))
	if input.Level == "" {
		input.Level = "info"
	}
	if expr := attributeExpr(src, parsed.Body, "access_log"); strings.TrimSpace(expr) != "" {
		input.AccessLog = parseBoolExpr(expr, true)
	}
	if nested := findNestedBlock(parsed.Body, "payload_log"); nested != nil {
		input.PayloadLog = parsePayloadLogInput(src, nested)
	}
	return input
}

func parsePayloadLogInput(src []byte, block *hclsyntax.Block) *configedit.PayloadLogInput {
	out := &configedit.PayloadLogInput{}
	if expr := attributeExpr(src, block.Body, "enabled"); strings.TrimSpace(expr) != "" {
		out.Enabled = parseBoolExpr(expr, false)
	}
	out.Dir = parseLiteralOrExpression(attributeExpr(src, block.Body, "dir"))
	out.Rotation = parseLiteralOrExpression(attributeExpr(src, block.Body, "rotation"))
	out.Retention = parseLiteralOrExpression(attributeExpr(src, block.Body, "retention"))
	if expr := strings.TrimSpace(attributeExpr(src, block.Body, "max_body_bytes")); expr != "" {
		if n, err := strconv.Atoi(expr); err == nil {
			out.MaxBodyBytes = &n
		}
	}
	if expr := strings.TrimSpace(attributeExpr(src, block.Body, "redact_guardrail_bodies")); expr != "" {
		out.RedactGuardrailBodies = boolPtr(parseBoolExpr(expr, false))
	}
	if nested := findNestedBlock(block.Body, "mongodb"); nested != nil {
		out.Mongo = parsePayloadMongoInput(src, nested)
	}
	return out
}

func parsePayloadMongoInput(src []byte, block *hclsyntax.Block) *configedit.PayloadMongoInput {
	out := &configedit.PayloadMongoInput{}
	out.URI = parseLiteralOrExpression(attributeExpr(src, block.Body, "uri"))
	out.Database = parseLiteralOrExpression(attributeExpr(src, block.Body, "database"))
	out.Collection = parseLiteralOrExpression(attributeExpr(src, block.Body, "collection"))
	out.Timeout = parseLiteralOrExpression(attributeExpr(src, block.Body, "timeout"))
	return out
}

func parseBlockSyntax(blockText string) (*hclsyntax.Block, []byte, error) {
	src := []byte(blockText)
	file, diags := hclsyntax.ParseConfig(src, "configure.hcl", hcl.Pos{Line: 1, Column: 1})
	if diags.HasErrors() {
		return nil, nil, errors.New(diags.Error())
	}
	body, ok := file.Body.(*hclsyntax.Body)
	if !ok || len(body.Blocks) != 1 {
		return nil, nil, fmt.Errorf("expected exactly one block")
	}
	return body.Blocks[0], src, nil
}

func findNestedBlock(body *hclsyntax.Body, blockType string) *hclsyntax.Block {
	for _, block := range body.Blocks {
		if block.Type == blockType {
			return block
		}
	}
	return nil
}

func nestedBlockSource(src []byte, body *hclsyntax.Body, blockType string) string {
	block := findNestedBlock(body, blockType)
	if block == nil {
		return ""
	}
	return syntaxBlockSource(src, block)
}

func syntaxBlockSource(src []byte, block *hclsyntax.Block) string {
	rng := block.Range()
	if rng.Start.Byte < 0 || rng.End.Byte > len(src) || rng.End.Byte < rng.Start.Byte {
		return ""
	}
	return string(src[rng.Start.Byte:rng.End.Byte])
}

func findNestedBlocks(body *hclsyntax.Body, blockType string) []*hclsyntax.Block {
	var out []*hclsyntax.Block
	for _, block := range body.Blocks {
		if block.Type == blockType {
			out = append(out, block)
		}
	}
	return out
}

func attributeExpr(src []byte, body *hclsyntax.Body, name string) string {
	if body == nil {
		return ""
	}
	attr, ok := body.Attributes[name]
	if !ok {
		return ""
	}
	rng := attr.Expr.Range()
	if rng.Start.Byte < 0 || rng.End.Byte > len(src) || rng.End.Byte < rng.Start.Byte {
		return ""
	}
	return strings.TrimSpace(string(src[rng.Start.Byte:rng.End.Byte]))
}

func parseLiteralOrExpression(expr string) string {
	expr = strings.TrimSpace(expr)
	if expr == "" {
		return ""
	}
	if unquoted, err := strconv.Unquote(expr); err == nil {
		return unquoted
	}
	return expr
}

func boolPtr(v bool) *bool {
	return &v
}

func parseBoolExpr(expr string, def bool) bool {
	value := strings.TrimSpace(expr)
	switch value {
	case "true":
		return true
	case "false":
		return false
	default:
		return def
	}
}

func parseQuotedListExpr(expr string) []string {
	if strings.TrimSpace(expr) == "" {
		return nil
	}
	var out []string
	for _, raw := range regexp.MustCompile(`"(?:\\.|[^"\\])*"`).FindAllString(expr, -1) {
		value, err := strconv.Unquote(raw)
		if err == nil {
			out = append(out, value)
		}
	}
	return out
}

func renderListenerBlock(input listenerInput) string {
	return configedit.RenderListenerBlock(input)
}

func renderAuthBlock(input authInput) string {
	return configedit.RenderAuthBlock(input)
}

func renderProviderBlock(input providerInput) string {
	return configedit.RenderProviderBlock(input, defaultSecretsPath())
}

func renderAliasBlock(input aliasInput) string {
	return configedit.RenderAliasBlock(input)
}

func renderProviderHealthBlock(input providerHealthInput) string {
	return configedit.RenderProviderHealthBlock(input)
}

func renderLoggingBlock(input loggingInput) string {
	return configedit.RenderLoggingBlock(input)
}

func renderStringOrExpression(value string) string {
	return configedit.RenderStringOrExpression(value)
}

func renderQuotedList(values []string) string {
	return configedit.RenderQuotedList(values)
}

func writeConfigFile(path, source string) error {
	return configedit.WriteConfigFile(path, source)
}

func writeProviderFiles(configPath, source string, update secretsUpdate) error {
	return configedit.WriteProviderFiles(configPath, source, configedit.SecretsUpdate{Path: update.path, Key: update.key, Value: update.value})
}

func writeFile(path string, body []byte, mode os.FileMode) error {
	return configedit.WriteFile(path, body, mode)
}

func validateGeneratedConfig(source []byte, filename string) error {
	return configedit.ValidateGeneratedConfig(source, filename)
}

func upsertBlock(source, blockText string, match func(topLevelBlock) bool) (string, error) {
	return configedit.UpsertBlock(source, blockText, match)
}

func removeBlock(source string, match func(topLevelBlock) bool) (string, bool, error) {
	return configedit.RemoveBlock(source, match)
}

func parseTopLevelBlocks(source string) ([]topLevelBlock, error) {
	return configedit.ParseTopLevelBlocks(source)
}

func providerBlockNames(blocks []topLevelBlock) []string {
	return configedit.ProviderBlockNames(blocks)
}

func aliasBlockNames(blocks []topLevelBlock) []string {
	return configedit.AliasBlockNames(blocks)
}

func availableProviderModels(blocks []topLevelBlock) []string {
	return configedit.AvailableProviderModels(blocks)
}

func availablePublicModels(blocks []topLevelBlock) []string {
	return configedit.AvailablePublicModels(blocks)
}

func modelNamesFromProviderBlock(block string) []string {
	return configedit.ModelNamesFromProviderBlock(block)
}

func targetProviderName(action, existingName, inputName string) string {
	if action == "update" && existingName != "" {
		return existingName
	}
	return inputName
}

func targetAliasName(action, existingName, inputName string) string {
	if action == "update" && existingName != "" {
		return existingName
	}
	return inputName
}
