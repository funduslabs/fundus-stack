import { configDefaults, defineConfig, type ViteUserConfig } from "vitest/config";

const config: ViteUserConfig = defineConfig({
  test: {
    // The SDK runs in a page: its package tests need the page's origin and storage.
    environment: "jsdom",
    // The module tests run in Playwright (`test:modules`).
    exclude: [...configDefaults.exclude, "test/**/*.spec.ts"],
  },
});
export default config;
