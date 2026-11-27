// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/hubot-sans";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/ibm-plex-sans";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/inter";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/ibm-plex-mono/400.css";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/ibm-plex-mono/500.css";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/ibm-plex-mono/600.css";
// oxlint-disable-next-line import/no-unassigned-import -- component stylesheet
import "../src/styles.css";
import { withThemeByDataAttribute } from "@storybook/addon-themes";
import type { Preview } from "@storybook/react-vite";
import { createRoot } from "react-dom/client";
import { Toaster } from "../src/components/Toast.tsx";
import { TooltipProvider } from "../src/components/Tooltip.tsx";

/**
 * Candidate brand fonts, switchable from the toolbar. Products set the same
 * variables. `mono: null` keeps the theme's default monospace stack.
 */
const fonts = {
  hubot: {
    sans: '"Hubot Sans Variable", "Inter Variable", ui-sans-serif, system-ui, sans-serif',
    mono: null,
    features: "normal",
  },
  plex: {
    sans: '"IBM Plex Sans Variable", "Inter Variable", ui-sans-serif, system-ui, sans-serif',
    mono: '"IBM Plex Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace',
    features: "normal",
  },
  inter: {
    sans: '"Inter Variable", "Inter", ui-sans-serif, system-ui, sans-serif',
    mono: null,
    features: '"cv11", "ss01"',
  },
} as const;

const preview: Preview = {
  globalTypes: {
    texture: {
      description: "Chassis grain",
      toolbar: {
        title: "Texture",
        icon: "grid",
        dynamicTitle: true,
        items: [
          { value: "on", title: "Texture on" },
          { value: "off", title: "Texture off" },
        ],
      },
    },
    font: {
      description: "Typeface",
      toolbar: {
        title: "Font",
        icon: "paragraph",
        dynamicTitle: true,
        items: [
          { value: "plex", title: "IBM Plex Sans + Mono" },
          { value: "hubot", title: "Hubot Sans" },
          { value: "inter", title: "Inter" },
        ],
      },
    },
  },
  initialGlobals: { font: "plex", texture: "on" },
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
      const font = fonts[context.globals["font"] as keyof typeof fonts] ?? fonts.plex;
      const root = document.documentElement.style;
      root.setProperty("--font-sans", font.sans);
      root.setProperty("--fui-font-features", font.features);
      if (font.mono) root.setProperty("--font-mono", font.mono);
      else root.removeProperty("--font-mono");
      if (context.globals["texture"] === "off") root.setProperty("--fui-texture", "none");
      else root.removeProperty("--fui-texture");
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
