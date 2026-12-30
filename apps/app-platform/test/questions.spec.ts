import type { IUsageEvent } from "@fundusstack/module-sdk";
import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Locator, Page } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

/** The questions of `questionModules.tsx` after the sign-in, and the sections of modules in the profile. */

const SURVEY = "May we ask you two things?";
const HANDBOOK = "Have you seen the new handbook?";
const USAGE = "May we count which pages you open?";
const NEWS = "May we send you news about Notes?";

const questionOf = (page: Page, name = SURVEY): Locator => page.getByRole("dialog", { name });

/** One of the two parts of the first question. */
const partOf = (page: Page, name: string): Locator => questionOf(page).getByRole("region", { name });

/** What the story kept under `name`. */
const kept = (page: Page, name: string): Promise<unknown> =>
  page.evaluate((key) => Reflect.get(window, key) as unknown, name);

/** The usage events the module got. */
const viewsOf = async (page: Page): Promise<unknown[]> => {
  const { events } = (await kept(page, "storyUsage")) as { events: IUsageEvent[] };
  return events.filter(({ name }) => name === "page_viewed").map(({ properties }) => properties);
};

test("each part is answered alone, then the next module asks, and then nobody does", async ({ page }) => {
  await openStory(page, "routes-shell--sign-in-question");
  await expect(questionOf(page)).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await partOf(page, USAGE).getByRole("button", { name: "No, Thanks" }).click();
  await expect(partOf(page, USAGE)).toHaveCount(0);
  expect(await kept(page, "storyAnswers")).toEqual({ usage: false });
  await partOf(page, NEWS).getByRole("button", { name: "Yes, You May" }).click();
  expect(await kept(page, "storyAnswers")).toEqual({ usage: false, news: true });
  await expect(questionOf(page)).toHaveCount(0);
  await questionOf(page, HANDBOOK).getByRole("button", { name: "Yes, I Have" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the page stays usable behind the question, which stays from page to page", async ({ page }) => {
  await openStory(page, "routes-shell--sign-in-question");
  await expect(questionOf(page)).toBeVisible();
  await expect(questionOf(page)).not.toHaveAttribute("aria-modal", "true");
  await page.getByRole("link", { name: "Teams" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Teams" })).toBeVisible();
  await expect(questionOf(page)).toBeVisible();
  // A dialog of the page opens above it and closes alone.
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await expect(questionOf(page)).toBeVisible();
});

test("closing is no answer: nothing is stored, and the next question comes", async ({ page }) => {
  await openStory(page, "routes-shell--sign-in-question");
  await questionOf(page).getByRole("button", { name: "Close" }).click();
  await expect(questionOf(page)).toHaveCount(0);
  await expect(questionOf(page, HANDBOOK)).toBeVisible();
  expect(await kept(page, "storyAnswers")).toBeUndefined();
});

test("the question works by keyboard: it has the focus, no key answers it by accident, Escape closes it", async ({
  page,
}) => {
  await openStory(page, "routes-shell--sign-in-question");
  await expect(questionOf(page)).toBeFocused();
  await page.keyboard.press("Enter");
  expect(await kept(page, "storyAnswers")).toBeUndefined();
  await page.keyboard.press("Tab");
  await expect(partOf(page, USAGE).getByRole("button", { name: "No, Thanks" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  expect(await kept(page, "storyAnswers")).toEqual({ usage: true });
  await questionOf(page).getByRole("button", { name: "Close" }).focus();
  // Nothing holds the focus inside: the console comes next.
  await page.keyboard.press("Tab");
  await expect(questionOf(page).locator(":focus")).toHaveCount(0);
  await expect(page.locator("header :focus")).toHaveCount(1);
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Escape");
  await expect(questionOf(page)).toHaveCount(0);
});

test("a question does not take the focus from what a person uses, says that it is there, and gives it back", async ({
  page,
}) => {
  await openStory(page, "routes-shell--sign-in-question");
  await questionOf(page).getByRole("button", { name: "Close" }).focus();
  await expect(questionOf(page, HANDBOOK)).toHaveCount(0);
  const search = page.getByRole("searchbox", { name: "Search by name or email" });
  await search.focus();
  await questionOf(page).getByRole("button", { name: "Close" }).dispatchEvent("click");
  await expect(questionOf(page, HANDBOOK)).toBeVisible();
  await expect(search).toBeFocused();
  await expect(page.getByRole("status").filter({ hasText: HANDBOOK })).toHaveCount(1);
  await questionOf(page, HANDBOOK).getByRole("button", { name: "Close" }).click();
  await expect(search).toBeFocused();
});

test("the question fits on a phone, leaves a part of the page free, and every answer can be reached", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openStory(page, "routes-shell--sign-in-question");
  await expectSettledAccessible(page);
  const box = await questionOf(page).boundingBox();
  expect(box?.height).toBeLessThanOrEqual(568 * 0.67);
  await expect(page.getByRole("button", { name: /^Account of Ada/u })).toBeInViewport({ ratio: 1 });
  await expect(questionOf(page).getByRole("button", { name: "Close" })).toBeInViewport({ ratio: 1 });
  for (const part of [USAGE, NEWS]) {
    const sizes = [];
    for (const name of ["No, Thanks", "Yes, You May"]) {
      const button = partOf(page, part).getByRole("button", { name });
      await button.scrollIntoViewIfNeeded();
      await expect(button).toBeInViewport({ ratio: 1 });
      sizes.push((await button.boundingBox())?.width);
    }
    expect(sizes[0]).toBe(sizes[1]);
  }
  const isWider = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(isWider).toBe(false);
});

test("a tour is offered first, then the module asks", async ({ page }) => {
  await openStory(page, "routes-shell--sign-in-question-after-tour");
  const tour = questionOf(page, "How would you like to start?");
  await expect(tour).toBeVisible();
  await expect(page.getByRole("dialog", { includeHidden: true })).toHaveCount(1);
  await tour.getByRole("button", { name: "I’ll explore on my own" }).click();
  await expect(questionOf(page)).toBeVisible();
});

test("questions that fail, never arrive or have nothing to ask leave the console as it is", async ({
  page,
}) => {
  await openStory(page, "routes-shell--sign-in-questions-failing");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible();
  await expect(page.locator('[data-extension-point="platform.sign-in-questions"]')).toHaveText("");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("could not be loaded")).toHaveCount(0);
});

test("without a plugin there is nothing of a question and no section in the profile", async ({ page }) => {
  await openStory(page, "routes-account--profile");
  await expect(page.getByRole("dialog", { name: "Account" })).toBeVisible();
  await expect(page.locator('[data-extension-point="platform.sign-in-questions"]')).toHaveCount(0);
  await expect(page.locator('[data-extension-point="platform.account.sections"]')).toHaveCount(0);
});

test("a receiver listens from the yes in the question to the withdrawal in the profile", async ({ page }) => {
  await openStory(page, "routes-account--profile-with-module-sections");
  const usage = page.getByRole("switch", { name: USAGE });
  await expect(usage).not.toBeChecked();
  expect(await viewsOf(page)).toEqual([]);
  // The question waits behind the open account.
  await page.keyboard.press("Escape");
  await partOf(page, USAGE).getByRole("button", { name: "Yes, You May" }).click();
  const home = { product: "platform", route: "/" };
  await expect.poll(() => viewsOf(page)).toEqual([home]);
  await page.getByRole("button", { name: /^Account of/u }).click();
  await page.getByRole("menuitem", { name: "Profile" }).click();
  await expect(usage).toBeChecked();
  await usage.click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /, organization$/u }).click();
  await page.getByRole("menuitem", { name: "Teams" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Teams" })).toBeVisible();
  expect(await viewsOf(page)).toEqual([home]);
});

test("a section that fails says so in its own place, and the profile stays", async ({ page }) => {
  await openStory(page, "routes-account--profile-with-module-sections");
  await expect(page.getByRole("region", { name: "Unwell" }).getByRole("button")).toHaveText("Reload");
  await expect(page.getByRole("region", { name: "Notes and You" }).getByRole("switch")).toHaveCount(2);
});
