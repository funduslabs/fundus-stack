// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/geist";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/hanken-grotesk";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/inter";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/schibsted-grotesk";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/dm-mono/400.css";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/dm-mono/500.css";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/space-mono/400.css";
// oxlint-disable-next-line import/no-unassigned-import -- component stylesheet
import "../src/styles.css";
import { withThemeByDataAttribute } from "@storybook/addon-themes";
import type { Preview } from "@storybook/react-vite";
import { createRoot } from "react-dom/client";
import { Toaster } from "../src/components/Toast.tsx";
import { TooltipProvider } from "../src/components/Tooltip.tsx";

/**
 * Candidate display faces for headings, switchable from the toolbar. Body text
 * stays Inter, labels Space Mono and code DM Mono. Products set the same
 * `--font-display` variable.
 */
const fonts = {
  geist: '"Geist Variable", "Inter Variable", ui-sans-serif, system-ui, sans-serif',
  hanken: '"Hanken Grotesk Variable", "Inter Variable", ui-sans-serif, system-ui, sans-serif',
  schibsted: '"Schibsted Grotesk Variable", "Inter Variable", ui-sans-serif, system-ui, sans-serif',
  inter: '"Inter Variable", ui-sans-serif, system-ui, sans-serif',
} as const;

const preview: Preview = {
  globalTypes: {
    font: {
      description: "Display face for headings",
      toolbar: {
        title: "Display",
        icon: "paragraph",
        dynamicTitle: true,
        items: [
          { value: "geist", title: "Geist" },
          { value: "hanken", title: "Hanken Grotesk" },
          { value: "schibsted", title: "Schibsted Grotesk" },
          { value: "inter", title: "Inter (no display face)" },
        ],
      },
    },
  },
  initialGlobals: { font: "geist" },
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
      document.documentElement.style.setProperty("--font-display", font);
      return <Story />;
    },
    (Story) => (
      <TooltipProvider>
        <Story />
      </TooltipProvider>
    ),
    withThemeByDataAttribute({
      themes: { Light: "light", Dark: "dark" },
      defaultTheme: "Light",
      attributeName: "data-theme",
    }),
  ],
};

export default preview;
