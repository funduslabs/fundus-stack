import type { Page } from "playwright/test";

/**
 * Chooses an action in the menu at the end of a table or list row.
 * @param page The test's page.
 * @param row The name of the row, e.g. "Claude Desktop".
 * @param action The label of the action, e.g. "Block".
 */
export async function chooseRowAction(page: Page, row: string, action: string): Promise<void> {
  await page.getByRole("button", { name: `Actions for ${row}`, exact: true }).click();
  await page.getByRole("menuitem", { name: action, exact: true }).click();
}
