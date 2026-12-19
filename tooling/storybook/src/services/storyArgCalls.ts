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
 *
 * @param page The test's page, with a story open.
 * @param name The name of the arg.
 * @returns The arguments of every call so far, oldest first.
 */
export async function storyArgCalls(page: Page, name: string): Promise<unknown[][]> {
  return page.evaluate((argName) => {
    // oxlint-disable-next-line no-underscore-dangle -- Storybook's name for its preview
    const preview: IStorybookPreview | undefined = window.__STORYBOOK_PREVIEW__;
    const render = preview?.storyRenders.at(-1);
    const arg = render === undefined ? undefined : preview?.storyStoreValue?.args.get(render.id)?.[argName];
    const calls: unknown = Reflect.get(Object(Reflect.get(Object(arg), "mock")), "calls");
    if (calls === undefined)
      throw new Error(`the arg ${argName} of the open story is no fn() of storybook/test`);
    const copy: unknown[][] = JSON.parse(
      JSON.stringify(calls, (_key, value: unknown) => (value instanceof Set ? [...value] : value)),
    );
    return copy;
  }, name);
}
