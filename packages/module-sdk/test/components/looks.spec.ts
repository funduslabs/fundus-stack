import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";

test("placeholders say once what loads and are silent themselves", async ({ page }) => {
  await openStory(page, "components-skeleton--shapes");
  await expect(page.getByRole("status")).toHaveText("Loading");
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  // What is known already stands there: the terms and the label.
  await expect(page.getByRole("term").first()).toHaveText("Status");
  await expect(page.getByText("Shown in the navigation.")).toBeVisible();
});

test("a loading table shows a placeholder of the right shape per column", async ({ page }) => {
  await openStory(page, "data-display-datatable--loading");
  const row = page.getByRole("table", { name: "MCP servers" }).locator("tbody tr").first();
  await expect(row.locator('[data-shape="badge"]')).toHaveCount(1);
  await expect(row.locator('[data-shape="icon-with-text"]')).toHaveCount(1);
});

test("a link in an alert has the colour of the text and a chevron", async ({ page }) => {
  await openStory(page, "data-display-alert--with-links");
  const alert = page.locator("[data-slot=alert]");
  const title = alert.getByText("Your servers must trust your certificate authority");
  const colour = await title.evaluate((element) => getComputedStyle(element).color);
  for (const name of ["Open the certificate", "Show the certificate authority"]) {
    const link = alert.getByRole("link", { name });
    await expect(link).toHaveCSS("color", colour);
    await expect(link.locator("svg")).toHaveCount(1);
  }
});

test("a compact empty state is lower than the usual one", async ({ page }) => {
  const heightOf = async (id: string): Promise<number> => {
    await openStory(page, id);
    return page.locator("[data-slot=empty-state]").evaluate((element) => element.clientHeight);
  };
  const compact = await heightOf("data-display-emptystate--compact");
  const usual = await heightOf("data-display-emptystate--default");
  expect(compact).toBeLessThan(usual * 0.8);
});
