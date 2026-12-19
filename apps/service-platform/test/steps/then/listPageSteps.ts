/**
 * @file `Then` steps that compare the pages of lists the `When` steps of
 * `listPageSteps.ts` remembered.
 */
import { deepStrictEqual, ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The ids of each page remembered as `name`. */
function pagesOf(world: PlatformWorld, name: string): string[][] {
  const pages = world.values.get(name);
  ok(pages !== undefined, `The scenario read no pages as "${name}".`);
  return JSON.parse(pages) as string[][];
}

Then(
  "the pages {string} are the pages {string}",
  function (this: PlatformWorld, actual: string, expected: string) {
    deepStrictEqual(pagesOf(this, actual), pagesOf(this, expected));
  },
);

Then(
  "the pages {string} list {int} resource(s) on {int} page(s)",
  function (this: PlatformWorld, name: string, count: number, pageCount: number) {
    const pages = pagesOf(this, name);
    deepStrictEqual(
      { resources: pages.flat().length, pages: pages.length },
      { resources: count, pages: pageCount },
    );
  },
);
