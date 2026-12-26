// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import * as sdk from "@fundusstack/module-sdk";
import * as components from "@fundusstack/module-sdk/components";
import * as host from "@fundusstack/module-sdk/host";
import * as fakes from "@fundusstack/module-sdk/fakes";
import { describe, expect, it } from "vitest";

/**
 * Every React component the SDK exports has a story in the
 * `*.stories.tsx` next to the file that defines it, which `stories.spec.ts`
 * opens in a browser (policy 06 § 6.4).
 */
const entryPoints = [
  { file: "index.ts", values: sdk },
  { file: "components.ts", values: components },
  { file: "host.ts", values: host },
  { file: "fakes.ts", values: fakes },
] as const;

/** A function component, or a component of React's `forwardRef` or `memo`. */
function isComponent(name: string, value: unknown): boolean {
  if (!/^[A-Z][a-z]/u.test(name)) return false;
  return typeof value === "function" || (typeof value === "object" && value !== null && "$$typeof" in value);
}

/** The exported components of every entry point, with the file each comes from. */
const exported = entryPoints.flatMap(({ file, values }) => {
  const source = readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
  return [...source.matchAll(/^export \{([^}]+)\} from "\.\/(.+)\.tsx?";$/gmu)].flatMap(([, names, from]) =>
    (names ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name !== "" && !name.startsWith("type "))
      .filter((name) => isComponent(name, (values as Record<string, unknown>)[name]))
      .map((name) => ({ name, file: from ?? "" })),
  );
});

describe("the stories", () => {
  it("find the exported components", () => {
    expect(exported.map(({ name }) => name)).toEqual(
      expect.arrayContaining([
        "PluginRegistryProvider",
        "PlatformProvider",
        "DevHost",
        "PluginStory",
        "LoginScreen",
        "PopoverAnchor",
      ]),
    );
  });

  it.each(exported)("show $name next to its file", ({ name, file }) => {
    const stories = new URL(`../src/${file}.stories.tsx`, import.meta.url);
    expect(existsSync(stories), `${file}.stories.tsx`).toBe(true);
    expect(readFileSync(stories, "utf8")).toMatch(new RegExp(`\\b${name}\\b`, "u"));
  });
});
