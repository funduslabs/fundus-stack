import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page } from "playwright/test";

/**
 * How the host boots and lays out the console. Module loading's failure cases
 * (never answers, arrives late, defective, unavailable, a missing file) are in
 * `modules.spec.ts`, access changes in `access.spec.ts`.
 */

/** What the booted host knows, read from the story's console (`storyHost` of `RouteStory`). */
function hostState(page: Page) {
  return page.evaluate(async () => {
    const host = Reflect.get(window, "storyHost") as {
      access: { session(): unknown };
      moduleList: unknown;
      modules: {
        settled: Promise<void>;
        states(): {
          module: { slug: string };
          status: string;
          reason?: string;
          platform?: { module: unknown };
        }[];
      };
    };
    await host.modules.settled;
    return {
      session: host.access.session(),
      moduleList: host.moduleList,
      states: host.modules.states().map(({ module, status, reason, platform }) => ({
        slug: module.slug,
        status,
        reason,
        own: platform?.module,
      })),
      remotes: Reflect.get(window, "storyRemotes") as unknown,
    };
  });
}

test("the host reads the session without the email address, and the tenant's modules in their order", async ({
  page,
}) => {
  await openStory(page, "routes-home--home");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible();
  const { session, moduleList } = await hostState(page);
  expect(session).toMatchObject({
    principal: { id: "01900000-0000-7616-8461-000000000000", type: "user", displayName: "Ada" },
    tenant: { name: "Kestrel Logistics" },
    language: "en",
  });
  expect(JSON.stringify(session)).not.toContain("@");
  expect(moduleList).toEqual([
    { slug: "notes", name: "Notes", position: 0 },
    { slug: "mcp-gateway", name: "MCP Gateway", position: 1 },
    { slug: "connector", name: "Connector", position: 2 },
    { slug: "legacy", name: "Legacy", position: 3 },
  ]);
});

test("the host loads every module of the list from the module proxy, checks it and gives it its own platform object", async ({
  page,
}) => {
  await openStory(page, "routes-home--home");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible();
  const { states, remotes } = await hostState(page);
  expect(remotes).toEqual([
    { name: "fundus_notes", entry: "/_modules/notes/mf-manifest.json" },
    { name: "fundus_mcp_gateway", entry: "/_modules/mcp-gateway/mf-manifest.json" },
    { name: "fundus_connector", entry: "/_modules/connector/mf-manifest.json" },
    { name: "fundus_legacy", entry: "/_modules/legacy/mf-manifest.json" },
  ]);
  expect(states.map(({ slug, status }) => [slug, status])).toEqual([
    ["notes", "ready"],
    ["mcp-gateway", "ready"],
    ["connector", "ready"],
    ["legacy", "unavailable"],
  ]);
  expect(states[0]?.own).toEqual({ slug: "notes", name: "Notes", version: "1.0.0" });
  expect(states[3]?.reason).toMatch(/legacy could not be loaded/u);
});

test("a module whose pages break the route tree is defective, and the others keep working", async ({
  page,
}) => {
  await openStory(page, "routes-module-pages--module-with-broken-pages");
  await expect(page.getByRole("heading", { level: 1, name: "Notebooks" })).toBeVisible();
  await expect
    .poll(async () => (await hostState(page)).states.find(({ slug }) => slug === "x-duplicate")?.status)
    .toBe("defective");
  await expect(page.getByRole("table", { name: "Notebooks" })).toBeVisible();
});

test("a page opened directly waits only for its own module", async ({ page }) => {
  await openStory(page, "routes-module-pages--sample-product-while-module-never-answers");
  // The loading screen would wait 3 s for every module.
  await expect(page.getByRole("heading", { level: 1, name: "Notebooks" })).toBeVisible({ timeout: 2500 });
});

test("the console shows the tenant, the user and, on the overview, its page and every module's pages", async ({
  page,
}) => {
  await openStory(page, "routes-home--home");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible();
  const banner = page.getByRole("banner");
  await expect(banner.getByText("Kestrel Logistics", { exact: true }).first()).toBeVisible();
  await expect(banner.getByRole("button", { name: "Account of Ada" })).toBeVisible();
  const navigation = page.getByRole("navigation", { name: "Main" });
  await expect(navigation.getByRole("link", { name: "Overview" })).toHaveAttribute("href", "/");
  await expect(navigation.getByRole("link", { name: "Notebooks" })).toHaveAttribute(
    "href",
    "/notes/notebooks",
  );
  const cards = page.getByRole("list", { name: "Products" });
  await expect(cards.getByRole("link", { name: "Open Notes" })).toHaveAttribute("href", "/notes");
  await expect(cards.getByText("Legacy")).toHaveCount(0);
  await expect(page.getByText("Recent notes")).toBeVisible();
});

test("a module's page is current in the navigation below /<slug>", async ({ page }) => {
  await openStory(page, "routes-module-pages--sample-product-notebooks");
  await expect(page.getByRole("heading", { level: 1, name: "Notebooks" })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Notebooks" }),
  ).toHaveAttribute("aria-current", "page");
});

test("the console and the modules speak German", async ({ page }) => {
  await openStory(page, "routes-home--home-in-german");
  await expect(page.getByRole("heading", { level: 1, name: "Willkommen, Ada" })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Hauptnavigation" }).getByRole("link", { name: "Notizbücher" }),
  ).toBeVisible();
  await expect(page.getByText("Neueste Notizen")).toBeVisible();
});

test("an unknown address is not found", async ({ page }) => {
  await openStory(page, "routes-not-found--not-found");
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
});
