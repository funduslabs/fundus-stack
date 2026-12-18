import { expect, type Page } from "playwright/test";

import type { IStorybookPreview } from "../interfaces/IStorybookPreview.ts";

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
        const preview: IStorybookPreview | undefined = window.__STORYBOOK_PREVIEW__;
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
