import type { Page } from "playwright/test";
import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";

const drawer = (page: Page) => page.getByRole("dialog");
const edge = (page: Page) => page.getByRole("separator", { name: "Change Width" });

/** Opens the story and the drawer with the first person. */
async function openDrawer(page: Page): Promise<void> {
  await openStory(page, "overlays-drawer--beside-a-list");
  await page.getByRole("button", { name: "Ada Lovelace" }).click();
  await expect(drawer(page)).toHaveAccessibleName("Ada Lovelace");
}

test.describe("Drawer", () => {
  test("leaves the list usable: another entry changes what it shows", async ({ page }) => {
    await openDrawer(page);
    await expect(drawer(page)).toHaveAccessibleDescription("Member of Engineering");
    await expectAccessible(page);

    await page.getByRole("button", { name: "Grace Hopper" }).click();

    await expect(drawer(page)).toHaveAccessibleName("Grace Hopper");
  });

  test("closes with Escape and gives the focus back", async ({ page }) => {
    await openDrawer(page);
    await expect(drawer(page)).toBeFocused();

    await page.keyboard.press("Escape");

    await expect(drawer(page)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Ada Lovelace" })).toBeFocused();
  });

  test("changes its width with the arrow keys, down to the least, and back with a double click", async ({
    page,
  }) => {
    await openDrawer(page);
    await expect(edge(page)).toHaveAttribute("aria-valuenow", "512");
    await edge(page).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(edge(page)).toHaveAttribute("aria-valuenow", "536");
    for (let step = 0; step < 12; step += 1) await page.keyboard.press("ArrowRight");
    await expect(edge(page)).toHaveAttribute("aria-valuenow", "352");

    await edge(page).dblclick();

    await expect(edge(page)).toHaveAttribute("aria-valuenow", "512");
  });

  test("follows the mouse that drags its edge", async ({ page }) => {
    await openDrawer(page);
    const right = page.viewportSize()!.width;
    // Once it has slid in.
    await expect.poll(async () => (await drawer(page).boundingBox())?.x).toBe(right - 512);
    const place = (await edge(page).boundingBox())!;
    await page.mouse.move(place.x + place.width / 2, 300);
    await page.mouse.down();
    await page.mouse.move(right - 600, 300, { steps: 4 });
    await page.mouse.up();

    await expect(edge(page)).toHaveAttribute("aria-valuenow", "600");
    await expect.poll(async () => (await drawer(page).boundingBox())?.width).toBe(600);
  });
});
