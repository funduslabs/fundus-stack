import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page, Request } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";
import { toasts } from "./support/toasts.ts";

const ORGANIZATION = "/api/platform/v1/organization";
const CLAUDE_DESKTOP = "01900000-0011-7636-8c61-756465000000";

/** The card of the product `name`. */
const card = (page: Page, name: string) =>
  page.locator("[data-product]").filter({ has: page.getByRole("heading", { level: 3, name, exact: true }) });

/** The row of the application `name`. */
const row = (page: Page, name: string) => page.getByRole("row").filter({ hasText: name });

/** Every request the page sends to the platform API from now on. */
function recordRequests(page: Page): Request[] {
  const requests: Request[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) requests.push(request);
  });
  return requests;
}

/** The changes (anything but `GET`) among `requests`. */
const changesOf = (requests: readonly Request[]) => requests.filter((request) => request.method() !== "GET");

/** Changes an application on the story's platform, releases the read it holds or lets it read further pages (`applicationHandlers.ts`). */
async function controlApplications(
  page: Page,
  control: {
    change?: { id: string; attributes: Record<string, unknown> };
    release?: boolean;
    recover?: boolean;
  },
): Promise<void> {
  await page.evaluate(async (body) => {
    const response = await fetch("/__story/applications", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error(`The story's applications control answered ${response.status}.`);
  }, control);
}

/** Picks the status `name` in the table's filter menu. */
async function pickFilter(page: Page, name: string): Promise<void> {
  await page.getByRole("button", { name: "Filter" }).click();
  await page.getByRole("menuitemcheckbox", { name }).click();
  await page.keyboard.press("Escape");
}

test.describe("products", () => {
  test("marks every product as enabled or not enabled, read-only", async ({ page }) => {
    const requests = recordRequests(page);
    await openStory(page, "routes-products--products");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fundus Products");
    const gateway = card(page, "Gateway");
    await expect(gateway.getByText("Enabled", { exact: true })).toBeVisible();
    await expect(gateway.getByRole("link", { name: "Contact Us" })).toHaveCount(0);
    const reports = card(page, "Reports");
    await expect(reports.getByText("Not enabled", { exact: true })).toBeVisible();
    await expect(reports.getByRole("link", { name: "Contact Us" })).toHaveAttribute(
      "href",
      "/organization/support",
    );
    await expect(
      page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Fundus Products" }),
    ).toHaveAttribute("href", "/organization/products");

    // No plan, seat, limit or date, and nothing that changes a product: operators enable and disable them.
    for (const name of ["Enabled", "Additional Products"]) {
      const list = page.getByRole("list", { name });
      await expect(list).toBeVisible();
      await expect(list.getByRole("button")).toHaveCount(0);
      await expect(list.getByText(/plan|seat|limit|trial|license/iu)).toHaveCount(0);
    }
    expect(changesOf(requests)).toEqual([]);
  });

  test("warns about an enabled product the console cannot load, and only about that one", async ({
    page,
  }) => {
    await openStory(page, "routes-products--products");
    const legacy = card(page, "Legacy");
    await expect(legacy.getByText("This product cannot be loaded")).toBeVisible();
    await expect(legacy.getByText(/does not support the installed version/u)).toBeVisible();
    await expect(
      page.getByRole("list", { name: "Needs Attention" }).getByRole("heading", { level: 3 }),
    ).toHaveText(["Legacy"]);
    await expect(card(page, "Gateway").getByText("This product cannot be loaded")).toHaveCount(0);
    await expectSettledAccessible(page);
  });

  test("does not warn about a product that is not enabled", async ({ page }) => {
    await openStory(page, "routes-products--products-with-incompatible-off");
    const legacy = card(page, "Legacy");
    await expect(legacy.getByText("Not enabled", { exact: true })).toBeVisible();
    await expect(legacy.getByText("This product cannot be loaded")).toHaveCount(0);
  });

  test("is only in the navigation of those who manage the organization", async ({ page }) => {
    await openStory(page, "routes-products--products-as-member");
    const navigation = page.getByRole("navigation", { name: "Main" });
    await expect(navigation.getByRole("link", { name: "Overview" })).toBeVisible();
    await expect(navigation.getByRole("link", { name: "Fundus Products" })).toHaveCount(0);
    await expect(page.locator('a[href="/organization/products"]')).toHaveCount(0);
  });

  test("speaks German", async ({ page }) => {
    await openStory(page, "routes-products--products-in-german");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fundus-Produkte");
    await expect(page.getByRole("heading", { level: 3, name: "Gateway" })).toBeVisible();
    await expect(card(page, "Gateway").getByText("Aktiviert", { exact: true })).toBeVisible();
    await expect(card(page, "Berichte").getByText("Nicht aktiviert", { exact: true })).toBeVisible();
  });
});

test.describe("applications", () => {
  test("lists the applications and blocks one after saying what it revokes, then unblocks it", async ({
    page,
  }) => {
    const requests = recordRequests(page);
    await openStory(page, "routes-applications--applications");
    await expect(
      page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Applications" }),
    ).toHaveAttribute("aria-current", "page");
    const claude = row(page, "Claude Desktop");
    await expect(claude.getByText(CLAUDE_DESKTOP)).toBeVisible();
    await expect(claude.getByText("Active", { exact: true })).toBeVisible();
    await expectSettledAccessible(page);

    await claude.getByRole("button", { name: "Block Claude Desktop" }).click();
    const block = page.getByRole("alertdialog", { name: "Block Claude Desktop?" });
    await expect(block.getByText(/all its tokens are revoked at once/u)).toBeVisible();
    // Registration is open: the client id and redirect hosts tell look-alikes apart.
    await expect(block.getByText(`Client ID: ${CLAUDE_DESKTOP}`)).toBeVisible();
    await expect(block.getByText("Redirects to 127.0.0.1:33418, claude.example.com")).toBeVisible();
    await block.getByRole("button", { name: "Block" }).click();
    await expect(claude.getByText("Blocked", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Unblock Claude Desktop" })).toBeVisible();
    const [patch, ...more] = changesOf(requests);
    expect(more).toEqual([]);
    expect(patch?.method()).toBe("PATCH");
    expect(new URL(patch?.url() ?? "").pathname).toBe(`${ORGANIZATION}/applications/${CLAUDE_DESKTOP}`);
    expect(patch?.headers()["if-match"]).toBe('"1"');
    expect(patch?.postDataJSON()).toEqual({
      data: { type: "applications", id: CLAUDE_DESKTOP, attributes: { status: "blocked" } },
    });

    await page.getByRole("button", { name: "Unblock Claude Desktop" }).click();
    await page
      .getByRole("alertdialog", { name: "Unblock Claude Desktop?" })
      .getByRole("button", { name: "Unblock" })
      .click();
    await expect(page.getByRole("button", { name: "Block Claude Desktop" })).toBeVisible();
    await expect(claude.getByText("Active", { exact: true })).toBeVisible();
    expect(changesOf(requests).at(-1)?.postDataJSON()).toEqual({
      data: { type: "applications", id: CLAUDE_DESKTOP, attributes: { status: "active" } },
    });
  });

  test("keeps the rows it has when a further page fails, and reads that page again", async ({ page }) => {
    const requests = recordRequests(page);
    /** The reads of the second page so far. */
    const further = () =>
      requests
        .map((request) => new URL(request.url()))
        .filter(
          (url) =>
            url.pathname === `${ORGANIZATION}/applications` && url.searchParams.get("page[after]") === "1",
        );
    await openStory(page, "routes-applications--applications-page-by-page");
    await expect(row(page, "Claude Desktop")).toBeVisible();
    await page.getByRole("button", { name: "Show More" }).click();
    // The console's query client tries a read a few times before it gives up.
    await expect(page.getByText("More applications could not be read.")).toBeVisible({ timeout: 15_000 });
    await expect(row(page, "Claude Desktop")).toBeVisible();
    const failed = further().length;
    expect(failed).toBeGreaterThan(0);

    await controlApplications(page, { recover: true });
    await page.getByRole("button", { name: "Try Again" }).click();
    await expect(row(page, "Unknown scraper")).toBeVisible();
    await expect(row(page, "Claude Desktop")).toBeVisible();
    // Read once more, each time in the order of the first page.
    expect(further()).toHaveLength(failed + 1);
    expect(new Set(further().map((url) => url.searchParams.get("sort")))).toEqual(new Set(["-lastUsedAt"]));
  });

  test("asks only about the application clicked last when reads answer out of order", async ({ page }) => {
    const requests = recordRequests(page);
    await openStory(page, "routes-applications--applications-answering-late");
    // The read of Claude Desktop waits; that of Cursor answers first.
    await page.getByRole("button", { name: "Block Claude Desktop" }).click();
    await page.getByRole("button", { name: "Block Cursor" }).click();
    const dialog = page.getByRole("alertdialog");
    await expect(dialog.getByText("Client ID: 01900000-0011-7637-8572-736f72000000")).toBeVisible();
    const late = page.waitForResponse((response) =>
      response.url().endsWith(`/applications/${CLAUDE_DESKTOP}`),
    );
    await controlApplications(page, { release: true });
    await late;
    // Give the late answer a chance to reach the page before looking again.
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    await expect(dialog).toHaveCount(1);
    await expect(dialog.getByText("Client ID: 01900000-0011-7637-8572-736f72000000")).toBeVisible();
    await dialog.getByRole("button", { name: "Block" }).click();
    await expect(page.getByRole("button", { name: "Unblock Cursor" })).toBeVisible();
    expect(changesOf(requests).map((request) => new URL(request.url()).pathname)).toEqual([
      `${ORGANIZATION}/applications/01900000-0011-7637-8572-736f72000000`,
    ]);
  });

  test("blocks an application whose last use changed while asking, but not one that changed otherwise", async ({
    page,
  }) => {
    await openStory(page, "routes-applications--applications-in-use");
    await page.getByRole("button", { name: "Block Claude Desktop" }).click();
    let dialog = page.getByRole("alertdialog", { name: "Block Claude Desktop?" });
    await expect(dialog).toBeVisible();
    // The application is in use meanwhile: a new last use and `ETag`.
    await controlApplications(page, {
      change: { id: CLAUDE_DESKTOP, attributes: { lastUsedAt: "2026-12-02T08:00:00Z" } },
    });
    await dialog.getByRole("button", { name: "Block" }).click();
    await expect(toasts(page).getByText("Claude Desktop is blocked.")).toBeVisible();
    await expect(row(page, "Claude Desktop").getByText("Blocked", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Unblock Claude Desktop" }).click();
    dialog = page.getByRole("alertdialog", { name: "Unblock Claude Desktop?" });
    await expect(dialog).toBeVisible();
    // Now where it redirects changed: the question no longer describes it.
    await controlApplications(page, {
      change: {
        id: CLAUDE_DESKTOP,
        attributes: { redirectUris: ["https://elsewhere.example.net/callback"] },
      },
    });
    await dialog.getByRole("button", { name: "Unblock" }).click();
    await expect(page.getByText(/Someone changed this in the meantime/u).first()).toBeVisible();
    await expect(row(page, "Claude Desktop").getByText("Blocked", { exact: true })).toBeVisible();
  });

  test("names native-app redirects by scheme and gives focus to the search when the row is gone", async ({
    page,
  }) => {
    await openStory(page, "routes-applications--native-application");
    await pickFilter(page, "Active");
    const block = page.getByRole("button", { name: "Block Claude Desktop" });
    await expect(block).toBeVisible();
    await expect(page.getByText("Redirects to com.example.app:", { exact: true })).toBeVisible();
    await block.focus();
    await block.click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Block" }).click();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    // Blocked, it is no longer among the active ones.
    await expect(block).toHaveCount(0);
    await expect(page.getByRole("searchbox", { name: "Search by name" })).toBeFocused();
  });

  test("filters by status", async ({ page }) => {
    await openStory(page, "routes-applications--applications");
    await expect(row(page, "Unknown scraper").getByText("Never", { exact: true })).toBeVisible();
    await expect(row(page, "Claude Desktop")).toBeVisible();
    await pickFilter(page, "Blocked");
    await expect(row(page, "Claude Desktop")).toHaveCount(0);
    await expect(row(page, "Unknown scraper")).toBeVisible();
  });

  test("reads no application without platform.manage_applications", async ({ page }) => {
    const requests = recordRequests(page);
    await openStory(page, "routes-applications--applications-as-member");
    await expect(page.getByText("You may not manage applications")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Block/u })).toHaveCount(0);
    await expect(
      page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Applications" }),
    ).toHaveCount(0);
    // The console reads the session, the modules and the notifications as always; the page reads nothing.
    expect(requests.map((request) => new URL(request.url()).pathname)).not.toContainEqual(
      expect.stringContaining(`${ORGANIZATION}/applications`),
    );
  });
});
