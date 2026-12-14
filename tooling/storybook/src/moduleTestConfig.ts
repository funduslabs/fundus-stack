import { defineConfig, devices, type PlaywrightTestConfig } from "playwright/test";

/** The files Playwright runs as module tests; Vitest of the same package excludes them. */
export const MODULE_TESTS = "test/**/*.spec.ts";

/** What `defineModuleTestConfig` needs to know of a frontend or package. */
export interface ModuleTestConfigOptions {
  /**
   * The port the built Storybook is served on during the tests; one per
   * frontend or package, so Turborepo can run them side by side.
   */
  readonly port: number;
  /** The output of `storybook build`, relative to the config: `storybook-static` by default. */
  readonly storybookDir?: string;
}

/**
 * The Playwright config of a frontend's or package's module tests: every
 * `test/**\/*.spec.ts` in Chromium against its built Storybook, served by
 * `vite preview` (so `vite` must be installed next to it), with the
 * story's API mocked by MSW (`mockApiLoader`). Run `storybook build` first.
 *
 * ```ts
 * // playwright.config.ts
 * export default defineModuleTestConfig({ port: 6108 });
 * ```
 *
 * @param options The port and where the built Storybook is.
 * @returns The config, for `export default` of `playwright.config.ts`.
 */
export function defineModuleTestConfig({
  port,
  storybookDir = "storybook-static",
}: ModuleTestConfigOptions): PlaywrightTestConfig {
  const baseURL = `http://127.0.0.1:${port}/`;
  const isCi = process.env["CI"] !== undefined && process.env["CI"] !== "";
  return defineConfig({
    testDir: ".",
    testMatch: MODULE_TESTS,
    forbidOnly: isCi,
    reporter: isCi ? [["github"], ["list"]] : "list",
    use: { ...devices["Desktop Chrome"], baseURL, trace: "retain-on-failure" },
    webServer: {
      command: `vite preview --outDir ${storybookDir} --host 127.0.0.1 --port ${port} --strictPort`,
      url: baseURL,
      reuseExistingServer: !isCi,
    },
  });
}
