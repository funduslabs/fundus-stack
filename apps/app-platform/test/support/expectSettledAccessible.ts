import type { Page } from "playwright/test";
import { expect, expectAccessible } from "@fundusstack/module-sdk/playwright";

/** What a page shows while it reads: skeletons, spinners, busy regions. */
const LOADING = '[aria-busy="true"], [data-slot="skeleton"], [data-slot="spinner"]';

/**
 * Checks the page once its reads have answered and dialogs, menus and theme
 * colours finished moving; axe measures still frames.
 * @param page The test's page, with a story open.
 */
export async function expectSettledAccessible(page: Page): Promise<void> {
  await expect(page.locator(LOADING)).toHaveCount(0);
  // Looping animations (spinners, pulses) never finish; only those that end are waited for. One that is
  // cancelled (a dialog replaced, a transition interrupted) rejects `finished` but has stopped too, and may
  // have been replaced by another: wait until none is left.
  await page.evaluate(async () => {
    const moving = () =>
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY)
        .filter((animation) => animation.playState === "running");
    for (let animations = moving(); animations.length > 0; animations = moving()) {
      await Promise.allSettled(animations.map((animation) => animation.finished));
    }
  });
  await expectAccessible(page);
}
