import { existsSync, readFileSync } from "node:fs";
import * as ui from "@fundusstack/ui";
import { describe, expect, it } from "vitest";

/**
 * Every React component the kit exports has a story in the `*.stories.tsx`
 * next to the file that defines it, which `stories.spec.ts` opens in a
 * browser (policy 06 § 6.4).
 */
const index = readFileSync(new URL("../src/index.ts", import.meta.url), "utf8");

/** The value exports of `src/index.ts`, with the file each comes from. */
const exported = [...index.matchAll(/^export \{([^}]+)\} from "\.\/(.+)\.tsx?";$/gmu)].flatMap(
  ([, names, file]) =>
    (names ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name !== "" && !name.startsWith("type "))
      .map((name) => ({ name, file: file ?? "" })),
);

/** A function component, or a component of React's `forwardRef` or `memo`. */
function isComponent(name: string, value: unknown): boolean {
  if (!/^[A-Z][a-z]/u.test(name)) return false;
  return typeof value === "function" || (typeof value === "object" && value !== null && "$$typeof" in value);
}

const components = exported.filter(({ name }) => isComponent(name, (ui as Record<string, unknown>)[name]));

describe("the stories", () => {
  it("find the exported components", () => {
    expect(components.map(({ name }) => name)).toContain("LoginScreen");
    expect(components.map(({ name }) => name)).toContain("PopoverAnchor");
  });

  it.each(components)("show $name next to its file", ({ name, file }) => {
    const stories = new URL(`../src/${file}.stories.tsx`, import.meta.url);
    expect(existsSync(stories), `${file}.stories.tsx`).toBe(true);
    expect(readFileSync(stories, "utf8")).toMatch(new RegExp(`\\b${name}\\b`, "u"));
  });
});
