import { expect, type Page } from "playwright/test";

import type { IStorybookPreview } from "../interfaces/IStorybookPreview.ts";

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
    const preview: IStorybookPreview | undefined = window.__STORYBOOK_PREVIEW__;
    const render = preview?.storyRenders.find((candidate) => candidate.id === storyId);
    return render?.phase === "finished" ? "finished" : false;
  }, id);
  const error = await page.locator("#error-message").textContent();
  expect(await outcome.jsonValue(), `story ${id}: ${error ?? ""}`).toBe("finished");
}
