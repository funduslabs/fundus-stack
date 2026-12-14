import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    // The module tests run in Playwright (`test:modules`).
    exclude: [...configDefaults.exclude, "test/**/*.spec.ts"],
  },
});
