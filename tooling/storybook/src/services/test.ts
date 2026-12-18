import {
  test as base,
  expect,
  type PlaywrightTestArgs,
  type PlaywrightTestOptions,
  type PlaywrightWorkerArgs,
  type PlaywrightWorkerOptions,
  type TestType,
} from "playwright/test";

import { UNHANDLED_REQUEST } from "../constants/UNHANDLED_REQUEST.ts";

/**
 * Playwright's `test` for module tests: fails a test whose page throws an
 * uncaught error or sends a request below `/api/` that no handler of the
 * story answers, so every network call of a module test is mocked by MSW.
 */
export const test: TestType<
  PlaywrightTestArgs & PlaywrightTestOptions & { readonly pageProblems: void },
  PlaywrightWorkerArgs & PlaywrightWorkerOptions
> = base.extend<{ readonly pageProblems: void }>({
  pageProblems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(`uncaught: ${error.message}`));
      page.on("console", (message) => {
        if (message.text().includes(UNHANDLED_REQUEST)) problems.push(`unmocked: ${message.text()}`);
      });
      await use();
      expect(problems, "the page threw or sent a request no handler answered").toEqual([]);
    },
    { auto: true },
  ],
});
