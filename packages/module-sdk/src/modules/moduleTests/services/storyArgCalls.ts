import type { Page } from "playwright/test";
import type { IStorybookPreview } from "../interfaces/IStorybookPreview.ts";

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
 * @param page The test's page, with a story open.
 * @param name The name of the arg.
 * @returns The arguments of every call so far, oldest first.
 */
export async function storyArgCalls(page: Page, name: string): Promise<unknown[][]> {
  return page.evaluate((argName) => {
    const preview: IStorybookPreview | undefined = Reflect.get(window, "__STORYBOOK_PREVIEW__");
    const render = preview?.storyRenders.at(-1);
    const arg = render === undefined ? undefined : preview?.storyStoreValue?.args.get(render.id)?.[argName];
    const mock: unknown = typeof arg === "function" ? Reflect.get(arg, "mock") : undefined;
    const calls: unknown = typeof mock === "object" && mock !== null ? Reflect.get(mock, "calls") : undefined;
    if (!Array.isArray(calls))
      throw new Error(`the arg ${argName} of the open story is no fn() of storybook/test`);
    const copied: unknown[][] = JSON.parse(
      JSON.stringify(calls, (_key, value: unknown) => (value instanceof Set ? [...value] : value)),
    );
    return copied;
  }, name);
}
