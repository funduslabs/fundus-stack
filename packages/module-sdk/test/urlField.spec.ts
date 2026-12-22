import type { Page } from "playwright/test";
import { expect, expectAccessible, openStory, storyArgCalls, test } from "@fundusstack/module-sdk/playwright";

/** The id of a story of `UrlField.stories.tsx`. */
const story = (name: string) => `urls-urlfield--${name}`;

/** The input of a custom URL. */
const customUrl = (page: Page) => page.getByRole("textbox", { name: "URL", exact: true });

/** The URL of the chosen address, which cannot be edited. */
const addressUrl = (page: Page) => page.getByRole("textbox", { name: "URL of the address" });

/** The list of addresses. */
const addresses = (page: Page) => page.getByRole("combobox", { name: "URL" });

/** The switch between the sources and a custom URL. */
const kind = (page: Page, name: string) =>
  page.getByRole("radiogroup", { name: "Kind of URL" }).getByRole("radio", { name });

test.describe("UrlField without an address to choose", () => {
  for (const [name, url] of [
    ["without-source", "https://orders.example.com"],
    ["source-fails", "https://partners.example.com/orders"],
    ["source-invalid", "https://partners.example.com/orders"],
    ["source-empty", "https://orders.example.com"],
  ] as const) {
    test(`is a plain input that keeps its value: ${name}`, async ({ page }) => {
      const answer =
        name === "without-source"
          ? undefined
          : page.waitForResponse((response) => response.url().includes("/api/partners/v1/addresses"));
      await openStory(page, story(name));
      await answer;
      await expect(customUrl(page)).toHaveValue(url);
      await expect(customUrl(page)).toBeEditable();
      await expect(page.getByRole("radiogroup")).toHaveCount(0);
      await customUrl(page).fill("https://new.example.com");
      expect((await storyArgCalls(page, "onChange")).at(-1)).toEqual(["https://new.example.com"]);
    });
  }
});

test.describe("UrlField recognises a saved URL", () => {
  test("as an address, with the link to where it is managed", async ({ page }) => {
    await openStory(page, story("address"));
    await expect(kind(page, "Partner systems")).toBeChecked();
    await expect(addresses(page)).toHaveText("Orders");
    await expect(addressUrl(page)).toHaveValue("https://partners.example.com/orders");
    await expect(addressUrl(page)).toHaveAttribute("readonly", "");
    await expect(page.getByRole("link", { name: "Manage" })).toHaveAttribute("href", "/partners/orders");
    await expect(page.getByText("Partner systems: client certificate required")).toBeVisible();
  });

  test("with a trailing slash, which stays", async ({ page }) => {
    await openStory(page, story("address-with-slash"));
    await expect(addresses(page)).toHaveText("Orders");
    await expect(addressUrl(page)).toHaveValue("https://partners.example.com/orders/");
    expect(await storyArgCalls(page, "onChange")).toEqual([]);
  });

  test("as a custom one when no source has it", async ({ page }) => {
    await openStory(page, story("custom-url"));
    await expect(kind(page, "Custom URL")).toBeChecked();
    await expect(customUrl(page)).toHaveValue("https://orders.example.com");
    await expect(page.getByText("No client certificate required")).toBeVisible();
  });

  test("as a custom one below an address, which leads to the same system", async ({ page }) => {
    await openStory(page, story("below-address"));
    await expect(kind(page, "Custom URL")).toBeChecked();
    await expect(customUrl(page)).toHaveValue("https://partners.example.com/orders/v2");
    await expect(page.getByText("Partner systems: client certificate required")).toBeVisible();
  });

  test("of the right one of two sources", async ({ page }) => {
    await openStory(page, story("two-sources"));
    await expect(kind(page, "Warehouses")).toBeChecked();
    await expect(addresses(page)).toHaveText("Bremen");
    await expect(page.getByText("No client certificate required")).toBeVisible();
  });

  test("that can no longer be chosen, keeps it and warns", async ({ page }) => {
    await openStory(page, story("unavailable"));
    await expect(addresses(page)).toHaveText("Archive");
    await expect(addressUrl(page)).toHaveValue("https://partners.example.com/archive");
    await expect(addresses(page)).toHaveAccessibleDescription(/switched off\. Calls to it will fail\./u);
  });

  test("whose target is gone, and says so", async ({ page }) => {
    await openStory(page, story("missing"));
    await expect(addresses(page)).toHaveText("Choose an address…");
    await expect(addressUrl(page)).toHaveValue("https://partners.example.com/gone");
    await expect(addresses(page)).toHaveAccessibleDescription(/no longer exists/u);
  });
});

test.describe("UrlField changes the URL", () => {
  test("to an address that can be chosen", async ({ page }) => {
    await openStory(page, story("default"));
    await kind(page, "Partner systems").click();
    await addresses(page).click();
    await expect(page.getByRole("option", { name: "Archive" })).toHaveAttribute("aria-disabled", "true");
    // axe reads the contrast once the list has faded in.
    await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
    await expectAccessible(page, { scope: "component" });
    await page.getByRole("option", { name: "Archive" }).click({ force: true });
    expect(await storyArgCalls(page, "onChange")).toEqual([]);
    await page.getByRole("option", { name: /^Stock/u }).click();
    expect(await storyArgCalls(page, "onChange")).toEqual([["https://partners.example.com/stock"]]);
    await expect(addresses(page)).toHaveText("Stock");
    await expect(page.getByRole("link", { name: "Manage" })).toHaveCount(0);
  });

  test("from an address to a custom one, which starts with the address", async ({ page }) => {
    await openStory(page, story("address"));
    await kind(page, "Custom URL").click();
    await expect(customUrl(page)).toHaveValue("https://partners.example.com/orders");
    await customUrl(page).fill("https://partners.example.com/stock");
    // It stays editable although it is an address now.
    await expect(kind(page, "Custom URL")).toBeChecked();
    await expect(customUrl(page)).toBeFocused();
  });

  test("and gives the custom one back when the user returns without choosing", async ({ page }) => {
    await openStory(page, story("custom-url"));
    await kind(page, "Partner systems").click();
    await expect(addressUrl(page)).toHaveCount(0);
    expect(await storyArgCalls(page, "onChange")).toEqual([[""]]);
    await kind(page, "Custom URL").click();
    await expect(customUrl(page)).toHaveValue("https://orders.example.com");
  });

  test("not while it is disabled", async ({ page }) => {
    await openStory(page, story("disabled"));
    await expect(addresses(page)).toBeDisabled();
    await expect(kind(page, "Custom URL")).toBeDisabled();
  });
});

test("UrlField gives the focus to what the user fills in", async ({ page }) => {
  await openStory(page, story("default"));
  await page.getByRole("button", { name: "Save" }).click();
  await expect(customUrl(page)).toBeFocused();
  await expect(customUrl(page)).toHaveAttribute("aria-invalid", "true");
  await kind(page, "Partner systems").click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(addresses(page)).toBeFocused();
  await expect(addresses(page)).toHaveAttribute("aria-invalid", "true");
});

test("UrlField speaks German", async ({ page }) => {
  await openStory(page, story("in-german"));
  await expect(page.getByRole("radio", { name: "Partnersysteme" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Eigene URL" })).toBeVisible();
  await expect(page.getByText(/gibt es nicht mehr/u)).toBeVisible();
});
