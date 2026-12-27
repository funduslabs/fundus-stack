import type { Page } from "playwright/test";
import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";

/** The id of a story of `SupportButton.stories.tsx`. */
const story = (name: string) => `support-supportbutton--${name}`;

/** The button, which is a link. */
const button = (page: Page, name = "Contact Support") => page.getByRole("link", { name, exact: true });

const REQUEST = "subject=Import%20failed&message=Import%2042%20stopped.%0AWhat%20can%20we%20do%3F";

test("with a module, a click opens the dialog with the request, and the link leads to the page", async ({
  page,
}) => {
  await openStory(page, story("with-module"));
  await expect(button(page)).toHaveAttribute("href", `/support?${REQUEST}`);
  await button(page).click();
  await expect(page.getByText(/^Dialog: /u)).toHaveText(
    `Dialog: ${JSON.stringify({ subject: "Import failed", message: "Import 42 stopped.\nWhat can we do?" })}`,
  );
  await page.getByRole("button", { name: "Open Help" }).click();
  await expect(page.getByText('Dialog: {"subject":"Opened by the page"}')).toBeVisible();
});

test("with a modifier key, the link opens in a new tab as every link does", async ({ page }) => {
  await openStory(page, story("with-module"));
  const [tab] = await Promise.all([
    page.context().waitForEvent("page"),
    button(page).click({ modifiers: ["ControlOrMeta"] }),
  ]);
  expect(
    new URL(tab.url() === "about:blank" ? await tab.evaluate(() => location.href) : tab.url()).pathname,
  ).toBe("/support");
  await expect(page.getByText("Dialog: closed")).toBeVisible();
});

test("with a mail address, the mail starts with the subject and the text", async ({ page }) => {
  await openStory(page, story("with-mail"));
  await expect(button(page)).toHaveAttribute(
    "href",
    `mailto:it-help@example.com?${REQUEST.replace("message=", "body=")}`,
  );
  await expect(button(page)).toHaveAttribute("target", "_blank");
});

test("the subject the installation set stays", async ({ page }) => {
  await openStory(page, story("with-mail-subject"));
  await expect(button(page)).toHaveAttribute(
    "href",
    /^mailto:it-help@example\.com\?Subject=Fundus&body=Import%2042/u,
  );
});

test("a chat stays as it is, also when the page opens it", async ({ page }) => {
  const url = "https://teams.example.com/l/chat/0/0?users=it-help@example.com";
  await page
    .context()
    .route("https://teams.example.com/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "Chat" }),
    );
  await openStory(page, story("with-chat"));
  await expect(button(page)).toHaveAttribute("href", url);
  const [chat] = await Promise.all([
    page.waitForEvent("popup"),
    page.getByRole("button", { name: "Open Help" }).click(),
  ]);
  await expect(chat).toHaveURL(url);
});

test("without help the button renders nothing", async ({ page }) => {
  await openStory(page, story("without-support"));
  await expect(page.getByText("No help here")).toBeVisible();
  await expect(page.getByRole("link")).toHaveCount(0);
});

test("the label is the one of the page, or in its language", async ({ page }) => {
  await openStory(page, story("own-label"));
  await expect(button(page, "Ask for More")).toBeVisible();
  await openStory(page, story("in-german"));
  await expect(button(page, "Support kontaktieren")).toBeVisible();
});
