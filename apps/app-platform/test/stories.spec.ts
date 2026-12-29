import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, expectRecordingMarks, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page } from "playwright/test";
import type { RouteParameter } from "./fixtures/RouteStory.tsx";
import { API_VALUES } from "./fixtures/apiValues.ts";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

/** An entry of the built Storybook's index: a story or a docs page. */
interface IIndexEntry {
  readonly type: "story" | "docs";
  readonly id: string;
  readonly title: string;
}

const index = JSON.parse(
  readFileSync(new URL("../storybook-static/index.json", import.meta.url), "utf8"),
) as { readonly entries: Record<string, IIndexEntry> };
const stories = Object.values(index.entries).filter((entry) => entry.type === "story");

/** Every text of the host's translation files, in both languages. */
const source = new URL("../src/", import.meta.url);
const translations = readdirSync(source, { recursive: true, encoding: "utf8" })
  .filter((file) => /(?:^|\/)locales\/[a-z]{2}\/[^/]+\.json$/u.test(file))
  .map((file) => JSON.parse(readFileSync(new URL(file, source), "utf8")) as object);

/** Long enough for a module that never answers: the host gives up on it after 10 s. */
const PAGE_TIMEOUT_MS = 12_000;

/** `parameters.route` of the story open on `page`. */
async function routeOf(page: Page, id: string): Promise<RouteParameter> {
  return page.evaluate((storyId) => {
    const preview = Reflect.get(window, "__STORYBOOK_PREVIEW__") as {
      storyRenders: { id: string; story?: { parameters: Record<string, unknown> } }[];
    };
    return preview.storyRenders.find((render) => render.id === storyId)?.story?.parameters["route"];
  }, id) as Promise<RouteParameter>;
}

// One test per story, independent of each other: spread them over the workers.
test.describe.configure({ mode: "parallel" });

// Every story shows its page's heading once the data has loaded (behind the dialog its address opens, if any),
// runs its `play` function, axe finds no violation, colour contrast included, and a recording would leave
// only fixed texts of the translations readable.
for (const story of stories)
  test(`${story.id} renders accessibly`, async ({ page }) => {
    test.setTimeout(PAGE_TIMEOUT_MS + 20_000);
    await openStory(page, story.id);
    const { heading, dialog } = await routeOf(page, story.id);
    await expect(page.getByRole("heading", { level: 1, name: heading, includeHidden: true })).toBeAttached({
      timeout: PAGE_TIMEOUT_MS,
    });
    if (dialog !== undefined) await expect(page.getByRole("dialog", { name: dialog })).toBeVisible();
    await expectSettledAccessible(page);
    await expectRecordingMarks(page, { translations, values: API_VALUES });
  });

test("the stories open every route of the host", async ({ page }) => {
  // Every address any story opens, read from the stories themselves.
  await openStory(page, "routes-home--home");
  const paths = await page.evaluate(async () => {
    const preview = Reflect.get(window, "__STORYBOOK_PREVIEW__") as {
      storyStoreValue: {
        cacheAllCSFFiles(): Promise<void>;
        extract(): Record<string, { parameters: { route?: { path: string } } }>;
      };
    };
    await preview.storyStoreValue.cacheAllCSFFiles();
    return Object.values(preview.storyStoreValue.extract()).flatMap(({ parameters }) =>
      parameters.route === undefined ? [] : [parameters.route.path],
    );
  });
  expect(paths).toContain("/organization/users");
  // The router the story booted for the owner, once the modules arrived: the host's pages and every module's.
  await expect
    .poll(() =>
      page.evaluate(async (opened) => {
        const uncovered = Reflect.get(window, "uncoveredHostRoutes") as (
          paths: string[],
        ) => Promise<string[]>;
        return uncovered(opened);
      }, paths),
    )
    .toEqual([]);
});

test("every route file has its stories next to it", () => {
  const routes = new URL("../src/routes/", import.meta.url);
  const files = readdirSync(routes).filter((file) => file.endsWith("Route.tsx"));
  expect(files).toContain("usersRoute.tsx");
  expect(
    files.filter((file) => !existsSync(new URL(file.replace(/\.tsx$/u, ".stories.tsx"), routes))),
  ).toEqual([]);
});
