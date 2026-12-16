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

/** A mock function of `fn()` from `storybook/test`, as a story's arg. */
interface StorybookMock {
  readonly mock: { readonly calls: readonly (readonly unknown[])[] };
}

/** What a module test reads of Storybook's preview (`iframe.html`), an internal of Storybook 10. */
interface StorybookPreview {
  /** The stories being rendered, with the phase each is in. */
  readonly storyRenders: readonly { readonly id: string; readonly phase?: string }[];
  /** The current args of every story. */
  readonly storyStoreValue?: {
    readonly args: { get(storyId: string): Record<string, unknown> | undefined };
  };
  /** The channel between Storybook's manager and preview, on which the controls update args. */
  readonly channel: {
    emit(event: string, payload: unknown): void;
    on(event: string, listener: (payload?: { message?: string }) => void): void;
    off(event: string, listener: (payload?: { message?: string }) => void): void;
  };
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
 * Gives the open story new args, as Storybook's controls do, and waits until
 * it has rendered with them: a module test's way to let a host change the
 * props of a component that is already on screen. Args not named keep their
 * value.
 *
 * @param page The test's page, with a story open.
 * @param args The args to change; they must survive `JSON.stringify`.
 */
export async function updateStoryArgs(page: Page, args: Record<string, unknown>): Promise<void> {
  const outcome = await page.evaluate(
    (updatedArgs) =>
      new Promise<string>((resolve) => {
        // oxlint-disable-next-line no-underscore-dangle -- Storybook's name for its preview
        const preview = window.__STORYBOOK_PREVIEW__;
        const render = preview?.storyRenders.at(-1);
        if (preview === undefined || render === undefined) {
          resolve("no story is open");
          return;
        }
        const outcomes: Record<string, (error?: { message?: string }) => string> = {
          storyRendered: () => "rendered",
          storyErrored: (error) => `errored: ${error?.message ?? ""}`,
          storyThrewException: (error) => `threw: ${error?.message ?? ""}`,
        };
        const listeners = Object.entries(outcomes).map(([event, describe]) => {
          const listener = (payload?: { message?: string }) => {
            for (const [name, other] of listeners) preview.channel.off(name, other);
            resolve(describe(payload));
          };
          preview.channel.on(event, listener);
          return [event, listener] as const;
        });
        preview.channel.emit("updateStoryArgs", { storyId: render.id, updatedArgs });
      }),
    args,
  );
  expect(outcome, "the story rendered with the new args").toBe("rendered");
}

/**
 * The calls of the arg `name` of the open story, a mock function of `fn()`
 * from `storybook/test`, since Storybook last rendered the story: one array
 * of arguments per call, a `Set` among them as an array. Storybook clears
 * the calls on every render, `updateStoryArgs` included. Fails when the arg
 * is no such function.
 *
 * ```ts
 * // LoginScreen.stories.tsx: `args: { onEmailSubmit: fn() }`
 * expect(await storyArgCalls(page, "onEmailSubmit")).toEqual([["ada@example.com"]]);
 * ```
 *
 * @param page The test's page, with a story open.
 * @param name The name of the arg.
 * @returns The arguments of every call so far, oldest first.
 */
export async function storyArgCalls(page: Page, name: string): Promise<unknown[][]> {
  return page.evaluate((argName) => {
    // oxlint-disable-next-line no-underscore-dangle -- Storybook's name for its preview
    const preview = window.__STORYBOOK_PREVIEW__;
    const render = preview?.storyRenders.at(-1);
    const arg = render === undefined ? undefined : preview?.storyStoreValue?.args.get(render.id)?.[argName];
    const calls = (arg as Partial<StorybookMock> | undefined)?.mock?.calls;
    if (calls === undefined)
      throw new Error(`the arg ${argName} of the open story is no fn() of storybook/test`);
    return JSON.parse(
      JSON.stringify(calls, (_key, value: unknown) => (value instanceof Set ? [...value] : value)),
    ) as unknown[][];
  }, name);
}

/** The best practices that only a whole page can meet, which a story of a component is not. */
const PAGE_RULES = ["landmark-one-main", "page-has-heading-one"] as const;

/** What `expectAccessible` checks. */
export interface ExpectAccessibleOptions {
  /**
   * `"page"` (the default) for a story of a route or screen, which needs a
   * main landmark and a level-1 heading; `"component"` for a story of a
   * component, which is checked without those two rules.
   */
  readonly scope?: "page" | "component";
}

/**
 * Checks the page with axe-core for WCAG 2.2 AA and best practices,
 * colour contrast included, and fails with every violation found. Wait for
 * the page's data before: what is still loading is not checked.
 *
 * @param page The test's page, with a story open.
 * @param options Whether the story shows a whole page or a component.
 */
export async function expectAccessible(page: Page, options: ExpectAccessibleOptions = {}): Promise<void> {
  const pageRules = options.scope === "component" ? PAGE_RULES : [];
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(
    async ({ tags, disabled }) => {
      const results = await window.axe?.run(document, {
        runOnly: { type: "tag", values: [...tags] },
        // A story shows a part of a page, not every landmark of one.
        rules: Object.fromEntries(["region", ...disabled].map((rule) => [rule, { enabled: false }])),
      });
      return (results?.violations ?? []).map(
        (violation) => `${violation.id}: ${violation.nodes.map((node) => node.html).join(", ")}`,
      );
    },
    { tags: AXE_TAGS, disabled: pageRules },
  );
  expect(violations, "axe found accessibility violations").toEqual([]);
}
