import { mockServiceWorker } from "@fundusstack/module-sdk/storybook";
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";

/**
 * A story next to every exported React component of the SDK and next to
 * the hooks that need a browser, with the API of each story mocked by MSW's
 * service worker.
 */
const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  viteFinal: (viteConfig) => mergeConfig(viteConfig, { plugins: [mockServiceWorker()] }),
};

export default config;
