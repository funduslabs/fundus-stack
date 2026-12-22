import { defineConfig, devices, type PlaywrightTestConfig } from "playwright/test";
import { MODULE_TESTS } from "../constants/MODULE_TESTS.ts";
import { canReuseTestServer } from "../config/canReuseTestServer.ts";
import type { IDefineModuleTestConfigArgs } from "../interfaces/IDefineModuleTestConfigArgs.ts";
import { isContinuousIntegration } from "../config/isContinuousIntegration.ts";

/**
 * The Playwright config of a frontend's or package's module tests: every
 * `test/**\/*.spec.ts` in Chromium against its built Storybook, served by
 * `vite preview` (so `vite` must be installed next to it), with the
 * story's API mocked by MSW (`mockApiLoader`). Run `storybook build` first.
 * The tests fail when something listens on the port already, unless
 * `FUNDUS_REUSE_TEST_SERVER=1` allows them to use it.
 *
 * ```ts
 * // playwright.config.ts
 * export default defineModuleTestConfig({ port: 6108 });
 * ```
 * @param args The port and where the built Storybook is.
 * @returns The config, for `export default` of `playwright.config.ts`.
 */
export function defineModuleTestConfig({
  port,
  storybookDir = "storybook-static",
}: IDefineModuleTestConfigArgs): PlaywrightTestConfig {
  const baseURL = `http://127.0.0.1:${port}/`;
  const isCi = isContinuousIntegration();
  return defineConfig({
    testDir: ".",
    testMatch: MODULE_TESTS,
    forbidOnly: isCi,
    reporter: isCi ? [["github"], ["list"]] : "list",
    use: { ...devices["Desktop Chrome"], baseURL, trace: "retain-on-failure" },
    webServer: {
      command: `vite preview --outDir ${storybookDir} --host 127.0.0.1 --port ${port} --strictPort`,
      url: baseURL,
      reuseExistingServer: canReuseTestServer(),
    },
  });
}
