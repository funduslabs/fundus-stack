import { readFileSync } from "node:fs";
import { expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";

/** An entry of the built Storybook's index: a story or a docs page. */
interface IIndexEntry {
  readonly type: "story" | "docs";
  readonly id: string;
  readonly title: string;
}

const index = JSON.parse(
  readFileSync(new URL("../storybook-static/index.json", import.meta.url), "utf8"),
) as {
  readonly entries: Record<string, IIndexEntry>;
};
const stories = Object.values(index.entries).filter((entry) => entry.type === "story");

// One test per story, independent of each other: spread them over the workers.
test.describe.configure({ mode: "parallel" });

// Every story opens in a real browser without an error, and axe finds no violation, colour contrast included.
// The development host is a whole page; every other story shows a component.
for (const story of stories)
  test(`${story.id} renders accessibly`, async ({ page }) => {
    await openStory(page, story.id);
    await expectAccessible(page, { scope: story.title === "Testing/DevHost" ? "page" : "component" });
  });
