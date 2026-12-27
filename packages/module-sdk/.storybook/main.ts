import { mockServiceWorker } from "@fundusstack/module-sdk/storybook";
import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";
import { mergeConfig } from "vite";

/**
 * A story next to every exported React component and next to the hooks that
 * need a browser, with the API of each story mocked by MSW's service worker.
 * Tailwind builds the stylesheet of the components.
 */
const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-themes"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  viteFinal: (viteConfig) => mergeConfig(viteConfig, { plugins: [mockServiceWorker(), tailwindcss()] }),
};

export default config;
