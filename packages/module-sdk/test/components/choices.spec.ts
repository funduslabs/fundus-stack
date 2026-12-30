import { expect, expectAccessible, openStory, storyArgCalls, test } from "@fundusstack/module-sdk/playwright";

test.describe("TagInput", () => {
  test("adds what is typed and chosen as a tag and empties the field", async ({ page }) => {
    await openStory(page, "forms-taginput--default");
    const input = page.getByRole("combobox", { name: "Roles" });

    await input.fill("bill");
    await expect(page.getByRole("option")).toHaveText(["Billing manager"]);
    await expectAccessible(page, { scope: "component" });
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");

    await expect(page.getByRole("button", { name: "Remove Billing manager" })).toBeVisible();
    await expect(input).toHaveValue("");
  });

  test("Backspace in the empty field removes the last tag, the button of a tag any", async ({ page }) => {
    await openStory(page, "forms-taginput--default");
    await page.getByRole("combobox", { name: "Roles" }).focus();

    await page.keyboard.press("Backspace");
    await expect(page.getByRole("button", { name: "Remove Developer" })).toHaveCount(0);
    await page.getByRole("button", { name: "Remove Auditor" }).click();

    await expect(page.getByRole("button", { name: /^Remove /u })).toHaveCount(0);
  });

  test("takes a text that is no option with Enter, a comma and on leaving", async ({ page }) => {
    await openStory(page, "forms-taginput--with-own-text");
    const input = page.getByRole("combobox", { name: "Roles" });
    await expect(page.getByRole("button", { name: "Remove Release manager" })).toBeVisible();
    await input.fill("On call,");
    await expect(page.getByRole("button", { name: "Remove On call" })).toBeVisible();
    await input.fill("Translator");
    await expectAccessible(page, { scope: "component" });
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Remove Translator" })).toBeVisible();
    await input.fill("Night shift");
    await input.blur();
    await expect(page.getByRole("button", { name: "Remove Night shift" })).toBeVisible();
    await expect(input).toHaveValue("");
  });

  test("drops a text that is no option without that", async ({ page }) => {
    await openStory(page, "forms-taginput--default");
    const input = page.getByRole("combobox", { name: "Roles" });
    await input.fill("Translator");
    await input.blur();
    await expect(input).toHaveValue("");
    await expect(page.getByRole("button", { name: "Remove Translator" })).toHaveCount(0);
  });

  test("cannot be changed while disabled", async ({ page }) => {
    await openStory(page, "forms-taginput--disabled");
    await expect(page.getByRole("combobox", { name: "Roles" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Remove Auditor" })).toBeDisabled();
  });
});

test.describe("Tile", () => {
  test("a click anywhere on it checks its checkbox, unless it is locked", async ({ page }) => {
    await openStory(page, "forms-tile--with-checkboxes");
    const tiles = page.locator("[data-slot=tile]");

    await tiles.filter({ hasText: "Contractor" }).click({ position: { x: 4, y: 4 } });
    await expect(page.getByRole("checkbox", { name: "Contractor" })).toBeChecked();

    await tiles.filter({ hasText: "Held already" }).click({ position: { x: 4, y: 4 }, force: true });
    await expect(page.getByRole("checkbox", { name: "Admin" })).toBeChecked();
  });

  test("a click anywhere on it chooses its radio button", async ({ page }) => {
    await openStory(page, "forms-tile--with-radio-items");
    await page
      .locator("[data-slot=tile]")
      .filter({ hasText: "Allow" })
      .click({ position: { x: 4, y: 4 } });
    await expect(page.getByRole("radio", { name: "Allow" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Block" })).not.toBeChecked();
  });
});

test.describe("SafeDeleteDialog", () => {
  test("deletes only once the word is typed", async ({ page }) => {
    await openStory(page, "overlays-safedeletedialog--with-word");
    const confirm = page.getByRole("button", { name: "Delete" });
    const field = page.getByRole("textbox", { name: "Type “Auditor” to confirm" });
    await expect(field).toBeFocused();
    await field.fill("Audit");
    await expect(confirm).toBeDisabled();
    await page.keyboard.press("Enter");
    expect(await storyArgCalls(page, "onConfirm")).toEqual([]);

    await field.fill("Auditor");
    await confirm.click();

    expect(await storyArgCalls(page, "onConfirm")).toHaveLength(1);
    expect(await storyArgCalls(page, "onOpenChange")).toEqual([[false]]);
  });

  test("only asks without a word", async ({ page }) => {
    await openStory(page, "overlays-safedeletedialog--without-word");
    await expect(page.getByRole("textbox")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Delete" })).toBeEnabled();
  });
});

test("Expandable takes folded content away from everybody", async ({ page }) => {
  await openStory(page, "components-expandable--open");
  const content = page.getByText("Design, Engineering and Support");
  await expect(content).toBeVisible();
  await page.getByRole("button", { name: "Teams" }).click();
  await expect(content).toHaveCount(0);
  await page.getByRole("button", { name: "Teams" }).click();
  await expect(content).toBeVisible();
});

test("Highlight marks every match and nothing without a search", async ({ page }) => {
  await openStory(page, "components-highlight--matches");
  await expect(page.locator("mark")).toHaveText(["ternal", "ternal"]);
  await openStory(page, "components-highlight--without-search");
  await expect(page.locator("mark")).toHaveCount(0);
});

test("HoverPopover opens under the mouse, by click and by keyboard", async ({ page }) => {
  await openStory(page, "overlays-hoverpopover--default");
  const trigger = page.getByRole("button", { name: "3 Agents" });
  const panel = page.getByRole("dialog", { name: "3 Agents" });

  await trigger.hover();
  await expect(panel).toBeVisible();
  await expectAccessible(page, { scope: "component" });
  await page.mouse.move(0, 0);
  await expect(panel).toHaveCount(0);

  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});
