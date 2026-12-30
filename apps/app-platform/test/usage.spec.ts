import type { IUsageEvent, IUsagePage } from "@fundusstack/module-sdk";
import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page } from "playwright/test";

const BOB = "01900000-0000-7626-8f62-000000000000";

/** What the receiver of the story got. */
const usageOf = (page: Page): Promise<{ events: IUsageEvent[]; pages: IUsagePage[] }> =>
  page.evaluate(() => {
    const { events, pages } = Reflect.get(window, "storyUsage") as {
      events: IUsageEvent[];
      pages: IUsagePage[];
    };
    return { events, pages };
  });

/** The name and properties of the events with one of these names, without how long a flow took. */
async function eventsOf(page: Page, ...names: readonly string[]): Promise<unknown[]> {
  const { events } = await usageOf(page);
  return events
    .filter(({ name }) => names.includes(name))
    .map(({ name, properties }) => {
      const { duration_ms: _duration, stack: _stack, ...others } = properties as Record<string, unknown>;
      return { name, ...others };
    });
}

/** Opens an address of the console as a link does. */
const navigate = (page: Page, address: string): Promise<void> =>
  page.evaluate(async (href) => {
    const host = Reflect.get(window, "storyHost") as {
      router: { navigate(options: { href: string }): Promise<void> };
    };
    await host.router.navigate({ href });
  }, address);

/** Opens the story and waits for its first page view. */
async function openConsole(page: Page): Promise<void> {
  await openStory(page, "routes-module-pages--with-usage-receiver");
  await expect
    .poll(() => eventsOf(page, "page_viewed"))
    .toEqual([{ name: "page_viewed", product: "notes", route: "/notes/notebooks" }]);
}

test("a page view has the pattern of the route, never an ID, a query or a title", async ({ page }) => {
  await openConsole(page);
  await navigate(page, `/organization/users/${BOB}?note=private#section`);
  await expect(page.getByRole("heading", { level: 1, name: "Bob" })).toBeVisible();
  // Another query is the same page.
  await navigate(page, `/organization/users/${BOB}?note=other`);
  await navigate(page, "/organization/users");
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
  await navigate(page, "/organization/unknown-page/of/ada");
  await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
  const routes = ["/organization/users/{userId}", "/organization/users", "/{path}"].map((route) => ({
    name: "page_viewed",
    product: "platform",
    route,
  }));
  await expect
    .poll(() => eventsOf(page, "page_viewed"))
    .toEqual([{ name: "page_viewed", product: "notes", route: "/notes/notebooks" }, ...routes]);

  const usage = await usageOf(page);
  // While the module loads, its page is announced as an unknown address of it.
  expect(usage.pages.map(({ route }) => route).filter((route) => route !== "/notes/{path}")).toEqual([
    "/notes/notebooks",
    ...routes.map(({ route }) => route),
  ]);
  // An address no page has is not recorded, nor is a module before it says that it sets the marks.
  for (const { route, isRecordable } of usage.pages)
    expect(isRecordable, route).toBe(route !== undefined && !route.endsWith("{path}"));
  for (const secret of [BOB, "private", "section", "Bob", "ada"]) {
    expect(JSON.stringify(usage)).not.toContain(secret);
  }
});

test("a page with secrets and a module without marks are announced and marked as never recorded", async ({
  page,
}) => {
  await openConsole(page);
  /** Whether the last announced page may be recorded, and whether what it shows is marked. */
  const recordingOf = async (address: string) => {
    await navigate(page, address);
    const { pages } = await usageOf(page);
    const isMarked = await page
      .getByRole("main")
      .evaluate((main) => main.querySelector('[data-recording="never-record"]') !== null);
    return { route: pages.at(-1)?.route, isRecordable: pages.at(-1)?.isRecordable, isMarked };
  };
  const recorded = { isRecordable: true, isMarked: false };
  const neverRecorded = { isRecordable: false, isMarked: true };
  const addresses = [
    ["/organization/teams", recorded],
    ["/organization/secrets", neverRecorded],
    ["/organization/identity-providers", neverRecorded],
    // Neither a page of the host nor known to be one of a module.
    ["/organization/{page}", neverRecorded],
    ["/crashing/items/{itemId}", neverRecorded],
    ["/notes/shared", recorded],
  ] as const;
  for (const [route, expected] of addresses)
    await expect
      .poll(() => recordingOf(route.replace("{itemId}", "itm-ada").replace("{page}", "ada")))
      .toEqual({ route, ...expected });
});

test("a recording leaves the texts of the console readable, and no name", async ({ page }) => {
  await openConsole(page);
  await navigate(page, "/organization/users");
  const main = page.getByRole("main");
  await expect(main.getByText("Bob", { exact: true }).first()).toBeVisible();
  const readable = await main.locator('[data-recording="fixed-text"]').allTextContents();
  expect(readable).toEqual(expect.arrayContaining(["Users", "Status"]));
  expect(readable).not.toContain("Bob");
});

test("a page is announced before it is rendered", async ({ page }) => {
  await openConsole(page);
  const headings = await page.evaluate(async () => {
    const usage = Reflect.get(window, "storyUsage") as { onPageAnnounced: (page: unknown) => void };
    const seen: (string | null | undefined)[] = [];
    const keep = usage.onPageAnnounced;
    usage.onPageAnnounced = (next) => {
      seen.push(document.querySelector("#storybook-root h1")?.textContent);
      keep(next);
    };
    const host = Reflect.get(window, "storyHost") as {
      router: { navigate(options: { href: string }): Promise<void> };
    };
    await host.router.navigate({ href: "/notes/shared" });
    return seen;
  });
  expect(headings).toEqual(["Notebooks"]);
});

test("a flow of the platform reports its start, refusal, cancelling and success", async ({ page }) => {
  await openConsole(page);
  await navigate(page, "/organization/webhooks");
  const open = () => page.getByRole("button", { name: "Add Webhook" }).click();
  const dialog = page.getByRole("dialog", { name: "Add Webhook" });
  await open();
  await dialog.getByRole("button", { name: "Create Webhook" }).click();
  await dialog.getByRole("button", { name: "Cancel" }).first().click();
  await expect(dialog).toBeHidden();
  await open();
  await dialog.getByRole("textbox", { name: "Endpoint URL" }).fill("https://ada.example/hook");
  await dialog.getByRole("combobox", { name: "Event Types" }).fill("notes.*");
  // The suggestions lie above the button until the field is left.
  await page.keyboard.press("Tab");
  await dialog.getByRole("button", { name: "Create Webhook" }).click();
  await expect(dialog).toBeHidden();
  const flow = { product: "platform", flow: "create_webhook" };
  await expect
    .poll(() => eventsOf(page, "flow_started", "flow_failed", "flow_cancelled", "flow_succeeded"))
    .toEqual([
      { name: "flow_started", ...flow },
      { name: "flow_failed", ...flow, error_code: "validation_failed" },
      { name: "flow_cancelled", ...flow },
      { name: "flow_started", ...flow },
      { name: "flow_succeeded", ...flow },
    ]);
  expect(JSON.stringify(await usageOf(page))).not.toContain("ada.example");
});

test("a page and a plugin that crash are reported without the message, and the console stays", async ({
  page,
}) => {
  await openConsole(page);
  await navigate(page, "/crashing/items/itm-ada");
  const error = { name: "interface_error", product: "crashing", error_name: "TypeError" };
  await expect
    .poll(() => eventsOf(page, "interface_error"))
    .toEqual([{ ...error, route: "/crashing/items/{itemId}" }]);
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  await navigate(page, "/");
  await expect(page.getByText("This part could not be shown.")).toBeVisible();
  await expect.poll(() => eventsOf(page, "interface_error")).toContainEqual({ ...error, route: "/" });
  const usage = JSON.stringify(await usageOf(page));
  expect(usage).not.toContain("Lovelace");
  expect(usage).not.toContain("itm-ada");
  expect(usage).not.toContain(new URL(page.url()).host);
});
