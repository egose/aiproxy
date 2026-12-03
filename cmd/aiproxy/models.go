package main

import (
	"context"
	"fmt"
	"io"
	"os"
	"sort"
	"strings"

	"charm.land/huh/v2"
	"github.com/egose/aiproxy/internal/config"
	"github.com/spf13/cobra"
	"golang.org/x/term"
)

func newModelsCommand() *cobra.Command {
	var cfgPath string
	var providerName string
	var upstream bool
	cmd := &cobra.Command{
		Use:   "models",
		Short: "List models for a provider from the config file",
		Long: fmt.Sprintf(`List models for a provider from the config file, or query its model endpoint with --upstream.

Upstream discovery is limited to %d pages, %d model entries, %d MiB per
response page, %d MiB total response bodies, and %s for the whole listing.
Earlier caller deadlines and per-request timeouts still apply. Repeated cursors,
inconsistent continuation metadata, and exceeded limits fail without printing
partial results. Gemini empty pages with a next-page token continue within these
limits. Anthropic has_more requires a nonempty page and a matching last_id.

For GitHub Copilot, --upstream shows advisory endpoint paths advertised for each
model. Listing leaves local configuration unchanged and does not establish access
or inference success. Declared Copilot models default to chat; explicitly add the
responses or messages capability to serve the corresponding native operation
(mock-verified).`,
			upstreamModelMaxPages, upstreamModelMaxEntries, upstreamModelMaxPageBytes>>20,
			upstreamModelMaxTotalBytes>>20, upstreamModelListTimeout),
		RunE: func(cmd *cobra.Command, args []string) error {
			return runModels(cmd.Context(), cfgPath, configFlagExplicit(cmd), providerName, upstream, cmd.OutOrStdout(), cmd.ErrOrStderr())
		},
	}
	cmd.Flags().StringVarP(&cfgPath, "config", "c", defaultConfigPath(), "path to config file (overrides $AIPROXY_CONFIG)")
	cmd.Flags().StringVarP(&providerName, "provider", "p", "", "provider name (skips the interactive prompt)")
	cmd.Flags().BoolVar(&upstream, "upstream", false, "list models from the upstream model endpoint instead of the config file")
	return cmd
}

func runModels(ctx context.Context, cfgPath string, explicit bool, providerName string, upstream bool, stdout, stderr io.Writer) error {
	rt, err := config.LoadFileOrEnv(cfgPath, explicit)
	if err != nil {
		return fmt.Errorf("config: %w", err)
	}
	providers := rt.Catalog.Providers()
	if len(providers) == 0 {
		fmt.Fprintln(stderr, "no enabled providers in config")
		return fmt.Errorf("no enabled providers in config")
	}
	sort.Slice(providers, func(i, j int) bool { return providers[i].Name < providers[j].Name })

	provider, err := resolveModelsProvider(providers, providerName, stdout)
	if err != nil {
		fmt.Fprintln(stderr, err.Error())
		return err
	}

	if upstream {
		return runModelsUpstream(ctx, provider, stdout, stderr)
	}

	fmt.Fprintf(stdout, "Provider %q (%s) — %d model(s):\n", provider.Name, provider.Type, len(provider.Models))
	for _, m := range provider.Models {
		fmt.Fprintf(stdout, "  %s\n", formatPublicModel(provider, m))
	}
	return nil
}

func runModelsUpstream(ctx context.Context, provider config.Provider, stdout, stderr io.Writer) error {
	models, err := listUpstreamModels(ctx, provider)
	if err != nil {
		fmt.Fprintln(stderr, err.Error())
		return err
	}
	configured := make(map[string]string, len(provider.Models))
	for _, m := range provider.Models {
		upstreamName := m.UpstreamName
		if upstreamName == "" {
			upstreamName = m.Name
		}
		if _, ok := configured[upstreamName]; !ok {
			configured[upstreamName] = provider.Name + "/" + m.Name
		}
	}
	fmt.Fprintf(stdout, "Provider %q (%s) — %d upstream model(s):\n", provider.Name, provider.Type, len(models))
	for _, m := range models {
		line := "  " + m.ID
		if m.DisplayName != "" && m.DisplayName != m.ID {
			line += " — " + m.DisplayName
		}
		if public, ok := configured[m.ID]; ok {
			line += " (configured as " + public + ")"
		} else {
			line += " (not in config)"
		}
		if provider.Type == config.ProviderTypeGitHubCopilot {
			endpoints := "unknown"
			if len(m.AdvertisedEndpoints) > 0 {
				endpoints = strings.Join(m.AdvertisedEndpoints, ", ")
			}
			line += " [advertised endpoints: " + endpoints + "]"
		}
		fmt.Fprintln(stdout, line)
	}
	return nil
}

func resolveModelsProvider(providers []config.Provider, name string, stdout io.Writer) (config.Provider, error) {
	if name != "" {
		for _, p := range providers {
			if p.Name == name {
				return p, nil
			}
		}
		return config.Provider{}, fmt.Errorf("unknown provider %q (available: %s)", name, providerNames(providers))
	}
	if !term.IsTerminal(int(os.Stdin.Fd())) {
		return config.Provider{}, fmt.Errorf("no provider given and stdin is not a terminal (use --provider with one of: %s)", providerNames(providers))
	}
	options := make([]huh.Option[string], 0, len(providers))
	for _, p := range providers {
		label := p.Name
		if p.DisplayName != "" {
			label += " — " + p.DisplayName
		}
		label += fmt.Sprintf(" (%s, %d model(s))", p.Type, len(p.Models))
		options = append(options, huh.NewOption(label, p.Name))
	}
	var selected string
	if err := huh.NewSelect[string]().Title("Provider").Options(options...).Value(&selected).Run(); err != nil {
		return config.Provider{}, fmt.Errorf("provider prompt: %w", err)
	}
	for _, p := range providers {
		if p.Name == selected {
			return p, nil
		}
	}
	return config.Provider{}, fmt.Errorf("unknown provider %q", selected)
}

func providerNames(providers []config.Provider) string {
	names := make([]string, 0, len(providers))
	for _, p := range providers {
		names = append(names, p.Name)
	}
	return strings.Join(names, ", ")
}

func formatPublicModel(provider config.Provider, model config.Model) string {
	var b strings.Builder
	b.WriteString(provider.Name + "/" + model.Name)
	if model.DisplayName != "" {
		b.WriteString(" — " + model.DisplayName)
	}
	caps := make([]string, 0, len(config.EffectiveCapabilities(provider.Type, model)))
	for _, c := range config.EffectiveCapabilities(provider.Type, model) {
		caps = append(caps, string(c))
	}
	b.WriteString(" [" + strings.Join(caps, ", ") + "]")
	if model.Protocol != "" {
		b.WriteString(" (protocol: " + string(model.Protocol) + ")")
	}
	if model.UpstreamName != "" && model.UpstreamName != model.Name {
		b.WriteString(" (upstream: " + model.UpstreamName + ")")
	}
	return b.String()
}
