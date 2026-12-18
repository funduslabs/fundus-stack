import { createRequire } from "node:module";
import { expect, type Page } from "playwright/test";

import { AXE_TAGS } from "../constants/AXE_TAGS.ts";
import { PAGE_RULES } from "../constants/PAGE_RULES.ts";
import type { ExpectAccessibleOptions } from "../interfaces/ExpectAccessibleOptions.ts";

/**
 * Checks the page with axe-core for WCAG 2.2 AA and best practices,
 * colour contrast included, and fails with every violation found. Wait for
 * the page's data before: what is still loading is not checked.
 *
 * @param page The test's page, with a story open.
 * @param options Whether the story shows a whole page or a component.
 */
export async function expectAccessible(page: Page, options: ExpectAccessibleOptions = {}): Promise<void> {
  const pageRules = options.scope === "component" ? PAGE_RULES : [];
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(
    async ({ tags, disabled }) => {
      const results = await window.axe?.run(document, {
        runOnly: { type: "tag", values: [...tags] },
        // A story shows a part of a page, not every landmark of one.
        rules: Object.fromEntries(["region", ...disabled].map((rule) => [rule, { enabled: false }])),
      });
      return (results?.violations ?? []).map(
        (violation) => `${violation.id}: ${violation.nodes.map((node) => node.html).join(", ")}`,
      );
    },
    { tags: AXE_TAGS, disabled: pageRules },
  );
  expect(violations, "axe found accessibility violations").toEqual([]);
}
