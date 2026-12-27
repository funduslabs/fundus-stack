import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";

test("an item with asChild is the link itself, with its shortcut, and opens with the keyboard", async ({
  page,
}) => {
  await page
    .context()
    .route("https://docs.example.com/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "Documentation" }),
    );
  await openStory(page, "overlays-dropdownmenu--link-item");
  await page.getByRole("button", { name: "Help" }).press("Enter");
  const item = page.getByRole("menuitem", { name: "Documentation" });
  await expect(item).toHaveAttribute("href", "https://docs.example.com/");
  await expect(item).toContainText("?");
  await expect(item).toBeFocused();
  const [tab] = await Promise.all([page.waitForEvent("popup"), page.keyboard.press("Enter")]);
  await expect(tab).toHaveURL("https://docs.example.com/");
});
