import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page, Request } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";
import { chooseRowAction } from "./support/chooseRowAction.ts";

const LOCAL_MODULES = "/api/platform/v1/auth/local-modules";

/** Every request the page sends from now on, to any address. */
function recordRequests(page: Page): Request[] {
  const requests: Request[] = [];
  page.on("request", (request) => requests.push(request));
  return requests;
}

/** The changes to local modules among `requests`, as method and path. */
const localChangesOf = (requests: readonly Request[]) =>
  requests
    .filter(
      (request) => request.method() !== "GET" && new URL(request.url()).pathname.startsWith(LOCAL_MODULES),
    )
    .map((request) => ({
      method: request.method(),
      path: new URL(request.url()).pathname,
      body: request.postDataJSON() as unknown,
      ifMatch: request.headers()["if-match"],
    }));

/** The remotes the host registered, once every module settled. */
async function remotesOf(page: Page): Promise<{ name: string; entry: string }[]> {
  return page.evaluate(async () => {
    const host = Reflect.get(window, "storyHost") as { modules: { settled: Promise<void> } };
    await host.modules.settled;
    return Reflect.get(window, "storyRemotes") as { name: string; entry: string }[];
  });
}

/** How often the page asked to load itself again. */
const reloadsOf = (page: Page): Promise<number> =>
  page.evaluate(() => Number(Reflect.get(window, "storyReloads") ?? 0));

/** The banner of the local modules, also behind the open account. */
const banner = (page: Page) =>
  page.getByRole("status", { includeHidden: true }).filter({ hasText: "Local modules for you only" });

/** The development section of the profile. */
const development = (page: Page) =>
  page.locator("section", { has: page.getByRole("heading", { level: 2, name: "Development", exact: true }) });

for (const story of ["routes-account--profile", "routes-account--profile-as-developer"]) {
  test(`a user without a local module loads no script from another origin (${story})`, async ({ page }) => {
    const requests = recordRequests(page);
    await openStory(page, story);
    await expect(page.getByRole("dialog", { name: "Account" })).toBeVisible();
    const remotes = await remotesOf(page);
    expect(remotes.length).toBeGreaterThan(0);
    for (const { entry } of remotes) expect(entry).toMatch(/^\/_modules\//u);
    const origin = new URL(page.url()).origin;
    const foreign = requests.filter(
      (request) =>
        ["script", "fetch", "xhr"].includes(request.resourceType()) &&
        new URL(request.url()).origin !== origin,
    );
    expect(foreign.map((request) => request.url())).toEqual([]);
    await expect(banner(page)).toHaveCount(0);
  });
}

test("without the permission the platform is not asked for local modules and the section is absent", async ({
  page,
}) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-account--profile");
  await expect(page.getByRole("dialog", { name: "Account" })).toBeVisible();
  await remotesOf(page);
  expect(requests.filter((request) => request.url().includes(LOCAL_MODULES))).toEqual([]);
  await expect(development(page)).toHaveCount(0);
});

test("a local module replaces the registered one, a new slug is added, and the banner names both", async ({
  page,
}) => {
  await openStory(page, "routes-account--profile-with-local-modules");
  await expect(page.getByRole("dialog", { name: "Account" })).toBeVisible();
  const remotes = await remotesOf(page);
  const entries = Object.fromEntries(remotes.map(({ name, entry }) => [name, entry]));
  expect(entries["fundus_notes"]).toBe("http://localhost:5173/mf-manifest.json");
  expect(entries["fundus_x_draft"]).toBe("https://127.0.0.1:4173/mf-manifest.json");
  expect(entries["fundus_gateway"]).toBe("/_modules/gateway/mf-manifest.json");
  // Switched off, or an address the host refuses whatever the platform stored: not loaded.
  expect(entries["fundus_x_paused"]).toBeUndefined();
  expect(entries["fundus_x_foreign"]).toBeUndefined();
  // The new module comes last, and both pass the checks of every module.
  const states = await page.evaluate(() => {
    const host = Reflect.get(window, "storyHost") as {
      modules: { states: () => { module: { slug: string }; status: string }[] };
    };
    return host.modules.states().map(({ module, status }) => [module.slug, status]);
  });
  expect(states.at(-1)).toEqual(["x-draft", "ready"]);
  expect(states).toContainEqual(["notes", "ready"]);

  await expect(banner(page)).toContainText("notes from http://localhost:5173");
  await expect(banner(page)).toContainText("x-draft from https://127.0.0.1:4173");
  await expect(banner(page)).not.toContainText("x-paused");
  await expect(banner(page)).not.toContainText("x-foreign");
  await expectSettledAccessible(page);
});

test("the banner stays on every page and switches every local module off, then reloads", async ({ page }) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-account--profile-with-local-modules");
  await expect(banner(page)).toBeVisible();
  await page.evaluate(async () => {
    const host = Reflect.get(window, "storyHost") as { router: { navigate: (to: object) => Promise<void> } };
    await host.router.navigate({ to: "/" });
  });
  await expect(banner(page)).toBeVisible();

  await banner(page).getByRole("button", { name: "Switch Off" }).click();
  await expect.poll(() => reloadsOf(page)).toBe(1);
  const changes = localChangesOf(requests);
  expect(changes.map(({ method, path }) => [method, path])).toEqual([
    ["PATCH", `${LOCAL_MODULES}/01900000-0015-7000-9000-000000000001`],
    ["PATCH", `${LOCAL_MODULES}/01900000-0015-7000-9000-000000000002`],
  ]);
  for (const change of changes) {
    expect(change.body).toMatchObject({ data: { attributes: { isEnabled: false } } });
    expect(change.ifMatch).toBe('"1"');
  }
});

test("the development section adds a new module and replaces a registered one, and reloads after each", async ({
  page,
}) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-account--profile-as-developer");
  const section = development(page);
  await expect(section.getByText("No local modules.")).toBeVisible();
  await expect(section.getByText("If a local module does not answer")).toBeVisible();
  await expectSettledAccessible(page);

  await section.getByRole("textbox", { name: "Slug" }).fill("x-draft");
  await section.getByRole("textbox", { name: "Address" }).fill("http://localhost:4173/");
  await section.getByRole("button", { name: "Run Locally" }).click();
  await expect.poll(() => reloadsOf(page)).toBe(1);

  await section.getByRole("textbox", { name: "Slug" }).fill("notes");
  await section.getByRole("textbox", { name: "Address" }).fill("https://127.0.0.1:5173");
  await section.getByRole("button", { name: "Run Locally" }).click();
  await expect.poll(() => reloadsOf(page)).toBe(2);

  expect(localChangesOf(requests).map(({ method, body }) => [method, body])).toEqual([
    [
      "POST",
      { data: { type: "local-modules", attributes: { slug: "x-draft", url: "http://localhost:4173" } } },
    ],
    [
      "POST",
      { data: { type: "local-modules", attributes: { slug: "notes", url: "https://127.0.0.1:5173" } } },
    ],
  ]);
});

test("a slug the user has gets the new address and is switched on; rows switch and remove", async ({
  page,
}) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-account--profile-with-local-modules");
  const section = development(page);
  await expect(section.getByRole("row", { name: /x-paused.*Off/u })).toBeVisible();

  await section.getByRole("textbox", { name: "Slug" }).fill("x-paused");
  await section.getByRole("textbox", { name: "Address" }).fill("http://localhost:5175");
  await section.getByRole("button", { name: "Run Locally" }).click();
  await expect.poll(() => reloadsOf(page)).toBe(1);

  await chooseRowAction(page, "notes", "Switch Off");
  await expect.poll(() => reloadsOf(page)).toBe(2);
  await chooseRowAction(page, "x-draft", "Remove");
  await expect.poll(() => reloadsOf(page)).toBe(3);

  expect(
    localChangesOf(requests).map(({ method, path, body }) => [method, path.split("/").at(-1), body]),
  ).toEqual([
    [
      "PATCH",
      "01900000-0015-7000-9000-000000000003",
      {
        data: {
          type: "local-modules",
          id: "01900000-0015-7000-9000-000000000003",
          attributes: { url: "http://localhost:5175", isEnabled: true },
        },
      },
    ],
    [
      "PATCH",
      "01900000-0015-7000-9000-000000000001",
      {
        data: {
          type: "local-modules",
          id: "01900000-0015-7000-9000-000000000001",
          attributes: { isEnabled: false },
        },
      },
    ],
    ["DELETE", "01900000-0015-7000-9000-000000000002", null],
  ]);
});

/** Every form of an address the host refuses, with why. */
const REFUSED_ADDRESSES = [
  ["another host", "http://example.com:5173"],
  ["a host that only starts with localhost", "http://localhost.example.com:5173"],
  ["a subdomain of localhost", "http://app.localhost:5173"],
  ["another loopback address", "http://127.0.0.2:5173"],
  ["IPv6 loopback", "http://[::1]:5173"],
  ["a private address", "http://192.168.1.20:5173"],
  ["no port", "http://localhost"],
  ["the default port, which is no port", "http://localhost:80"],
  ["a user name", "http://dev@localhost:5173"],
  ["a user name and password", "http://dev:secret@localhost:5173"],
  ["a path", "http://localhost:5173/remote"],
  ["a query", "http://localhost:5173/?entry=1"],
  ["a fragment", "http://localhost:5173/#entry"],
  ["another scheme", "ftp://localhost:5173"],
  ["a file", "file:///Users/dev/remote.js"],
  ["no scheme", "localhost:5173"],
  ["not an address", "my module"],
] as const;

test("every address that is not localhost or 127.0.0.1 with a port and nothing else is refused before it is sent", async ({
  page,
}) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-account--profile-as-developer");
  const section = development(page);
  await section.getByRole("textbox", { name: "Slug" }).fill("x-draft");
  const address = section.getByRole("textbox", { name: "Address" });
  for (const [form, url] of REFUSED_ADDRESSES) {
    await test.step(form, async () => {
      await address.fill(url);
      await section.getByRole("button", { name: "Run Locally" }).click();
      await expect(
        section.getByText("Only localhost or 127.0.0.1 with a port", { exact: false }),
      ).toBeVisible();
    });
  }
  await section.getByRole("textbox", { name: "Slug" }).fill("X Draft");
  await address.fill("http://localhost:5173");
  await section.getByRole("button", { name: "Run Locally" }).click();
  await expect(section.getByText("Use lowercase letters", { exact: false })).toBeVisible();
  expect(localChangesOf(requests)).toEqual([]);
  expect(await reloadsOf(page)).toBe(0);
});

test("a local module that does not answer says what to check", async ({ page }) => {
  await openStory(page, "routes-module-status--local-module-does-not-answer");
  await expect(page.getByRole("heading", { level: 1, name: "x-offline is unavailable" })).toBeAttached();
  await expect(
    page.getByText("The local module does not answer at its address.", { exact: false }),
  ).toBeVisible();
  await expect(banner(page)).toContainText("x-offline from http://localhost:5199");
});
