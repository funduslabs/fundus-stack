import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Locator, Page } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

const TOUR = "Tour of the servers";

const questionOf = (page: Page): Locator =>
  page.getByRole("dialog", { name: "How would you like to start?" });

/** Opens a story of the home page and waits until every module has arrived. */
async function openHome(page: Page, story: string, name = "Ada"): Promise<void> {
  await openStory(page, `routes-home--${story}`);
  await expect(
    page.getByRole("heading", { level: 1, name: `Welcome, ${name}`, includeHidden: true }),
  ).toBeAttached();
  await page.evaluate(async () => {
    const host = Reflect.get(window, "storyHost") as { modules: { settled: Promise<unknown> } };
    await host.modules.settled;
  });
}

/** What the platform stored, in order. */
const storedOf = (page: Page): Promise<unknown> =>
  page.evaluate(() => Reflect.get(window, "storyTourChoices") as unknown);

/** Opens the user menu. */
async function openUserMenu(page: Page, name = "Ada"): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^Account of ${name}`, "u") }).click();
  await expect(page.getByRole("menuitem", { name: "Profile" })).toBeVisible();
}

/** Nothing of a tour: no question, and no entry in the user menu and the command menu. */
async function expectNoTour(page: Page): Promise<void> {
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await openUserMenu(page);
  await expect(page.getByRole("menuitem", { name: TOUR })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("option", { name: "Profile" })).toBeVisible();
  await expect(page.getByRole("option", { name: TOUR })).toHaveCount(0);
}

/** The tour started: the module's page says so, and the address does not start it again. */
async function expectStarted(page: Page): Promise<void> {
  await expect(page.getByText("Step 1 of the tour")).toBeVisible();
  const address = await page.evaluate(() => {
    const host = Reflect.get(window, "storyHost") as { router: { state: { location: { href: string } } } };
    return host.router.state.location.href;
  });
  expect(address).toBe("/x-guide/servers");
}

test("the owner of a demo takes the tour: the module starts it, the answer is stored and nobody asks again", async ({
  page,
}) => {
  await openHome(page, "tour-offered");
  await expect(questionOf(page)).toContainText(TOUR);
  await expect(questionOf(page)).toContainText("About five minutes.");
  await questionOf(page).getByRole("button", { name: "Show Me Around" }).click();
  await expectStarted(page);
  await expect.poll(() => storedOf(page)).toEqual(["tour"]);
  await page.getByRole("link", { name: "Overview" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible();
  await expect(questionOf(page)).toHaveCount(0);
});

for (const { how, close } of [
  {
    how: "answers it",
    close: (page: Page) => questionOf(page).getByRole("button", { name: "I’ll explore on my own" }).click(),
  },
  {
    how: "closes it",
    close: (page: Page) => questionOf(page).getByRole("button", { name: "Close" }).click(),
  },
  { how: "presses Escape", close: (page: Page) => page.keyboard.press("Escape") },
]) {
  test(`the owner explores alone when they get the question and ${how}`, async ({ page }) => {
    await openHome(page, "tour-offered");
    await expect(questionOf(page)).toBeVisible();
    await close(page);
    await expect(questionOf(page)).toHaveCount(0);
    await expect.poll(() => storedOf(page)).toEqual(["exploration"]);
    await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible();
  });
}

test("the question works by keyboard: no key answers it by accident, Tab reaches both answers", async ({
  page,
}) => {
  await openHome(page, "tour-offered");
  await expect(questionOf(page)).toBeFocused();
  await expect(questionOf(page)).toHaveAccessibleDescription(
    "Take a guided tour, or look around by yourself.",
  );
  await page.keyboard.press("Enter");
  await expect(questionOf(page)).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "I’ll explore on my own" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Show Me Around" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expectStarted(page);
});

test("the question fits on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openHome(page, "tour-offered");
  for (const name of ["Show Me Around", "I’ll explore on my own", "Close"]) {
    await expect(questionOf(page).getByRole("button", { name })).toBeInViewport({ ratio: 1 });
  }
  const isWider = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(isWider).toBe(false);
  await expectSettledAccessible(page);
});

test("an answer that cannot be stored holds nobody up", async ({ page }) => {
  await openHome(page, "tour-answer-not-stored");
  await questionOf(page).getByRole("button", { name: "Show Me Around" }).click();
  await expectStarted(page);
  expect(await storedOf(page)).toEqual([]);
});

test("at the next sign-in nobody asks; starting the tour from the user menu changes the answer once", async ({
  page,
}) => {
  await openHome(page, "tour-answered");
  await openUserMenu(page);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // By keyboard, as a menu is used: the first letter of the entry leads to it.
  await page.keyboard.press("t");
  await expect(page.getByRole("menuitem", { name: TOUR })).toBeFocused();
  await page.keyboard.press("Enter");
  await expectStarted(page);
  await expect.poll(() => storedOf(page)).toEqual(["tour"]);
  // The tour can be started again at any time, which is no new answer.
  await page.getByRole("link", { name: "Overview" }).click();
  await openUserMenu(page);
  await page.getByRole("menuitem", { name: TOUR }).click();
  await expectStarted(page);
  expect(await storedOf(page)).toEqual(["tour"]);
});

test("an invited colleague is not asked, but starts the tour from the command menu", async ({ page }) => {
  await openHome(page, "tour-as-colleague", "Bob");
  await expect(page.getByRole("button", { name: /^Account of Bob/u })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("tour");
  await page.getByRole("option", { name: TOUR }).click();
  await expectStarted(page);
  expect(await storedOf(page)).toEqual([]);
});

test("while the platform does not say whether to ask, nobody is asked, but the tour is in the menu", async ({
  page,
}) => {
  await openHome(page, "tour-choice-unknown");
  await openUserMenu(page);
  await expect(page.getByRole("menuitem", { name: TOUR })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

for (const { who, story } of [
  { who: "a demo whose modules offer no tour", story: "demo-without-tour" },
  { who: "a customer", story: "tour-in-customer-tenant" },
  { who: "a tenant whose demo mode is unknown", story: "tour-in-unknown-mode" },
]) {
  test(`${who} sees nothing of a tour, and the platform is not asked about it`, async ({ page }) => {
    const asked: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/auth/me/tour-choice")) asked.push(request.url());
    });
    await openHome(page, story);
    await expectNoTour(page);
    expect(asked).toEqual([]);
  });
}
