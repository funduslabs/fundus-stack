import { configDefaults, defineConfig, type ViteUserConfig } from "vitest/config";

const config: ViteUserConfig = defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    // The module tests run in Playwright (`test:modules`).
    exclude: [...configDefaults.exclude, "test/**/*.spec.ts"],
  },
});
export default config;
