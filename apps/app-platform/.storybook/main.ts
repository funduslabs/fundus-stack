import { mockServiceWorker } from "@fundusstack/module-sdk/storybook";
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";

/**
 * The stories next to the host's routes (`src/routes/*Route.stories.tsx`),
 * booted as `startHost` boots it, against the platform API of
 * `test/fixtures/` through MSW's service worker. Tailwind comes from `postcss.config.mjs`.
 */
const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  viteFinal: (viteConfig) => mergeConfig(viteConfig, { plugins: [mockServiceWorker()] }),
};

export default config;
