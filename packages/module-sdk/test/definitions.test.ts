import {
  defineExtensionPoint,
  defineModule,
  definePlugin,
  isLanguage,
  localizedText,
  platformCommands,
  platformTours,
  SUPPORTED_LANGUAGES,
  type,
} from "@fundusstack/module-sdk";
import { isOwnOriginPath } from "@fundusstack/module-sdk/host";
import { describe, expect, it } from "vitest";

describe("the definitions of a module", () => {
  it("defineModule, defineExtensionPoint and definePlugin return frozen copies without side effects", () => {
    const point = defineExtensionPoint({
      id: "notes.tabs",
      version: 1,
      kind: "meta",
      isMultiple: true,
      description: "Tabs.",
      meta: localizedText,
    });
    const plugin = definePlugin(point, { meta: { en: "A", de: "B" } });
    const module = defineModule({
      slug: "notes",
      version: "1.0.0",
      platform: "^0.5",
      extensionPoints: [point],
      plugins: [plugin],
    });
    expect(Object.isFrozen(point) && Object.isFrozen(plugin) && Object.isFrozen(module)).toBe(true);
    expect({ ...plugin }).toEqual({ extensionPoint: point, meta: { en: "A", de: "B" }, order: 0 });
    expect({ ...module }).toEqual({
      slug: "notes",
      version: "1.0.0",
      platform: "^0.5",
      extensionPoints: [point],
      plugins: [plugin],
    });
    expect(
      definePlugin(platformCommands, {
        order: 3,
        meta: { label: { en: "New", de: "Neu" }, icon: "plus", path: "/" },
      }).order,
    ).toBe(3);
  });

  it("type carries a type only", () => {
    expect(type<{ serverId: string }>()).toEqual({});
  });

  it("localizedText takes a text in every language", () => {
    expect(localizedText.safeParse({ en: "Costs", de: "Kosten" }).success).toBe(true);
    expect(localizedText.safeParse({ en: "Costs" }).success).toBe(false);
    expect(localizedText.safeParse({ en: "", de: "Kosten" }).success).toBe(false);
  });

  it("platformTours takes a title, a description and a path of the module, with or without an action", () => {
    const texts = { title: { en: "Tour", de: "Tour" }, description: { en: "Short.", de: "Kurz." } };
    const { meta } = platformTours;
    expect(meta.safeParse({ ...texts, path: "/" }).success).toBe(true);
    expect(meta.safeParse({ ...texts, path: "/notebooks", action: "start-tour" }).success).toBe(true);
    expect(meta.safeParse({ ...texts, path: "https://example.com" }).success).toBe(false);
    expect(meta.safeParse({ title: texts.title, path: "/" }).success).toBe(false);
  });

  it("speaks English and German", () => {
    expect(SUPPORTED_LANGUAGES).toEqual(["en", "de"]);
    expect([isLanguage("de"), isLanguage("fr")]).toEqual([true, false]);
  });

  it("isOwnOriginPath accepts only paths on the page's own origin", () => {
    expect(isOwnOriginPath("/organization/users?tab=1")).toBe(true);
    for (const path of [
      "//evil.example",
      "/\t/evil.example",
      "/\\evil.example",
      "https://evil.example",
      "relative",
    ]) {
      expect(isOwnOriginPath(path)).toBe(false);
    }
  });
});
