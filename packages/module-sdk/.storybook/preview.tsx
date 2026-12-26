// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/geist";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/hanken-grotesk";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/inter";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/schibsted-grotesk";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/space-grotesk";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/dm-mono/400.css";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/dm-mono/500.css";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/space-mono/400.css";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/space-mono/700.css";
// oxlint-disable-next-line import/no-unassigned-import -- component stylesheet
import "../src/styles.css";
import { mockApiLoader } from "@fundusstack/module-sdk/fakes";
import { withThemeByDataAttribute } from "@storybook/addon-themes";
import type { Preview } from "@storybook/react-vite";
import { createRoot } from "react-dom/client";
import { Toaster } from "../src/modules/components/components/Toast.tsx";
import { TooltipProvider } from "../src/modules/components/components/Tooltip.tsx";
import { UiTranslationProvider } from "../src/modules/components/providers/UiTranslationProvider.tsx";

const dmMono = '"DM Mono", ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';

/**
 * Candidate font pairings, switchable from the toolbar. Each sets a display
 * face for headings and a mono face for code; body text stays Inter and labels
 * Space Mono. Products set the same `--font-display` and `--font-mono`
 * variables.
 */
const fonts = {
  geist: {
    display: '"Geist Variable", "Inter Variable", ui-sans-serif, system-ui, sans-serif',
    mono: dmMono,
  },
  space: {
    display: '"Space Grotesk Variable", "Inter Variable", ui-sans-serif, system-ui, sans-serif',
    mono: '"Space Mono", ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace',
  },
  hanken: {
    display: '"Hanken Grotesk Variable", "Inter Variable", ui-sans-serif, system-ui, sans-serif',
    mono: dmMono,
  },
  schibsted: {
    display: '"Schibsted Grotesk Variable", "Inter Variable", ui-sans-serif, system-ui, sans-serif',
    mono: dmMono,
  },
  inter: { display: '"Inter Variable", ui-sans-serif, system-ui, sans-serif', mono: dmMono },
} as const;

const preview: Preview = {
  // The API of each story's `parameters.mockApi.handlers`, through MSW.
  loaders: [mockApiLoader],
  globalTypes: {
    language: {
      description: "Language of the kit's own texts",
      toolbar: {
        title: "Language",
        icon: "globe",
        dynamicTitle: true,
        items: [
          { value: "en", title: "English" },
          { value: "de", title: "Deutsch" },
        ],
      },
    },
    font: {
      description: "Display and code faces",
      toolbar: {
        title: "Display",
        icon: "paragraph",
        dynamicTitle: true,
        items: [
          { value: "geist", title: "Geist + DM Mono" },
          { value: "space", title: "Space Grotesk + Space Mono" },
          { value: "hanken", title: "Hanken Grotesk" },
          { value: "schibsted", title: "Schibsted Grotesk" },
          { value: "inter", title: "Inter (no display face)" },
        ],
      },
    },
  },
  initialGlobals: { font: "geist", language: "en" },
  // One Toaster for the whole preview, like at the root of an app. Mounting it
  // per story would give docs pages one toaster (and one copy of each toast)
  // per story.
  beforeAll() {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    root.render(<Toaster />);
    return () => {
      root.unmount();
      host.remove();
    };
  },
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    controls: { expanded: true },
    backgrounds: { disable: true },
    a11y: { test: "error" },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Foundations",
          "Components",
          "Forms",
          "Overlays",
          "Navigation",
          "Data display",
          "Layouts",
          "Screens",
          "Examples",
        ],
      },
    },
  },
  decorators: [
    (Story, context) => {
      const font = fonts[context.globals["font"] as keyof typeof fonts] ?? fonts.geist;
      document.documentElement.style.setProperty("--font-display", font.display);
      document.documentElement.style.setProperty("--font-mono", font.mono);
      return <Story />;
    },
    (Story, context) => (
      <UiTranslationProvider language={String(context.globals["language"] ?? "en")}>
        <TooltipProvider>
          <Story />
        </TooltipProvider>
      </UiTranslationProvider>
    ),
    withThemeByDataAttribute({
      themes: { Light: "light", Dark: "dark" },
      defaultTheme: "Light",
      attributeName: "data-theme",
    }),
  ],
};

export default preview;
