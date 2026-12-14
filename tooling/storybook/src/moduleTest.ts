import { createRequire } from "node:module";
import type AxeCore from "axe-core";
import {
  test as base,
  expect,
  type Page,
  type PlaywrightTestArgs,
  type PlaywrightTestOptions,
  type PlaywrightWorkerArgs,
  type PlaywrightWorkerOptions,
  type TestType,
} from "playwright/test";

/** What a module test reads of Storybook's preview (`iframe.html`), an internal of Storybook 10. */
interface StorybookPreview {
  /** The stories being rendered, with the phase each is in. */
  readonly storyRenders: readonly { readonly id: string; readonly phase?: string }[];
}

declare global {
  interface Window {
    /** Storybook's preview, set by `iframe.html`. */
    readonly __STORYBOOK_PREVIEW__?: StorybookPreview;
    /** axe-core, injected by `expectAccessible`. */
    readonly axe?: typeof AxeCore;
  }
}

/** The rule sets axe checks: WCAG 2.2 AA and best practices. */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] as const;

/** What MSW logs for a request that no handler answered; `mockApiLoader` lets it through only below `/api/`. */
const UNHANDLED_REQUEST = "without a matching request handler";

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

export { expect };

/**
 * Opens the story `id` (`routes--users`) of the built Storybook alone, as
 * `iframe.html` renders it, and waits until its loaders, rendering and
 * `play` function have finished. Fails when the story is missing or throws.
 *
 * @param page The test's page.
 * @param id The story's id, as in Storybook's address bar.
 */
export async function openStory(page: Page, id: string): Promise<void> {
  await page.goto(`iframe.html?id=${encodeURIComponent(id)}&viewMode=story`);
  const outcome = await page.waitForFunction((storyId) => {
    const { classList } = document.body;
    // Storybook shows its error display for a missing story, a failing loader, render or `play`.
    if (classList.contains("sb-show-errordisplay")) return "errored";
    if (classList.contains("sb-show-nopreview")) return "missing";
    // oxlint-disable-next-line no-underscore-dangle -- Storybook's name for its preview
    const render = window.__STORYBOOK_PREVIEW__?.storyRenders.find((candidate) => candidate.id === storyId);
    return render?.phase === "finished" ? "finished" : false;
  }, id);
  const error = await page.locator("#error-message").textContent();
  expect(await outcome.jsonValue(), `story ${id}: ${error ?? ""}`).toBe("finished");
}

/**
 * Checks the page with axe-core for WCAG 2.2 AA and best practices,
 * colour contrast included, and fails with every violation found. Wait for
 * the page's data before: what is still loading is not checked.
 *
 * @param page The test's page, with a story open.
 */
export async function expectAccessible(page: Page): Promise<void> {
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async (tags) => {
    const results = await window.axe?.run(document, {
      runOnly: { type: "tag", values: [...tags] },
      // A story shows a part of a page, not every landmark of one.
      rules: { region: { enabled: false } },
    });
    return (results?.violations ?? []).map(
      (violation) => `${violation.id}: ${violation.nodes.map((node) => node.html).join(", ")}`,
    );
  }, AXE_TAGS);
  expect(violations, "axe found accessibility violations").toEqual([]);
}
