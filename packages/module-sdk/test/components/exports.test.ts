// @vitest-environment node
import { readFileSync } from "node:fs";
import {
  badgeVariants,
  buttonVariants,
  cn,
  commandMenuShortcutKeys,
  isNavigationIconName,
  NAVIGATION_ICONS,
  dismissToast,
  principalKey,
  toast,
  toastPromise,
} from "@fundusstack/module-sdk/components";
import { describe, expect, it } from "vitest";

// The exports that are not React components; module tests (`*.spec.ts`) open the components.

/** Every key of a resource of `src/modules/components/locales/`, dotted, with the text it holds. */
function entriesOf(resource: object, prefix = ""): [string, unknown][] {
  return Object.entries(resource).flatMap(([key, value]) =>
    typeof value === "object" && value !== null
      ? entriesOf(value, `${prefix}${key}.`)
      : [[`${prefix}${key}`, value]],
  );
}

/** The kit's texts in `language`, as `UiTranslationProvider` loads them. */
function locale(language: string): object {
  return JSON.parse(
    readFileSync(
      new URL(`../../src/modules/components/locales/${language}/ui.json`, import.meta.url),
      "utf8",
    ),
  ) as object;
}

describe("the kit's texts", () => {
  it("has every text in English and German, none empty", () => {
    const english = entriesOf(locale("en"));
    const german = entriesOf(locale("de"));
    expect(german.map(([key]) => key)).toEqual(english.map(([key]) => key));
    const empty = [...english, ...german].filter(
      ([, text]) => typeof text !== "string" || text.trim() === "",
    );
    expect(empty).toEqual([]);
  });
});

describe("principalKey", () => {
  it("tells principals of different kinds with the same id apart", () => {
    expect(principalKey({ type: "users", id: "a" })).toBe("users:a");
    expect(principalKey({ type: "teams", id: "a" })).toBe("teams:a");
  });
});

describe("cn", () => {
  it("lets later classes win, including custom tokens", () => {
    expect(cn("px-2 text-fg", "px-4 text-fg-muted")).toBe("px-4 text-fg-muted");
    expect(cn("shadow-raised", "shadow-pressed")).toBe("shadow-pressed");
    expect(cn("text-base text-fg", "text-sm")).toBe("text-fg text-sm");
  });
});

describe("buttonVariants and badgeVariants", () => {
  it("give the classes of a variant, for elements that only look like a button or badge", () => {
    expect(buttonVariants({ variant: "primary" })).not.toBe(buttonVariants({ variant: "danger" }));
    expect(badgeVariants({ tone: "success" })).not.toBe(badgeVariants({ tone: "danger" }));
  });
});

describe("isNavigationIconName", () => {
  it("knows exactly the names of NAVIGATION_ICONS", () => {
    expect(Object.keys(NAVIGATION_ICONS).every(isNavigationIconName)).toBe(true);
    expect(isNavigationIconName("book")).toBe(true);
    expect(isNavigationIconName("no-such-icon")).toBe(false);
    expect(isNavigationIconName("toString")).toBe(false);
  });
});

describe("commandMenuShortcutKeys", () => {
  it("is ⌘K on Apple devices and Ctrl+K elsewhere", () => {
    expect(commandMenuShortcutKeys()).toEqual([expect.stringMatching(/^(?:⌘|Ctrl)$/u), "K"]);
  });
});

describe("toast", () => {
  it("returns the id of the toast, its own or a new one", () => {
    expect(toast("Saving", { id: "save" })).toBe("save");
    expect(toast("Saved", { variant: "success" })).toMatch(/^[\da-f-]{36}$/u);
    dismissToast();
  });

  it("hands on the outcome of its promise", async () => {
    await expect(
      toastPromise(Promise.resolve(42), { loading: "…", success: "Done", error: "Failed" }),
    ).resolves.toBe(42);
    dismissToast();
  });
});
