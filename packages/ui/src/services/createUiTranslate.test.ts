import { describe, expect, it } from "vitest";
import de from "../locales/de/ui.json";
import en from "../locales/en/ui.json";
import { createUiTranslate } from "./createUiTranslate.ts";

/** Every key of a resource, dotted, with the texts it holds. */
function entriesOf(resource: object, prefix = ""): [string, unknown][] {
  return Object.entries(resource).flatMap(([key, value]) =>
    typeof value === "object" && value !== null
      ? entriesOf(value, `${prefix}${key}.`)
      : [[`${prefix}${key}`, value]],
  );
}

describe("createUiTranslate", () => {
  it("has every text in English and German, none empty", () => {
    const english = entriesOf(en);
    const german = entriesOf(de);
    expect(german.map(([key]) => key)).toEqual(english.map(([key]) => key));
    const empty = [...english, ...german].filter(
      ([, text]) => typeof text !== "string" || text.trim() === "",
    );
    expect(empty).toEqual([]);
  });

  it("returns the German text, with its placeholders filled in", () => {
    const t = createUiTranslate("de");
    expect(t("dialog.close")).toBe("Schließen");
    expect(t("dataTable.sortBy", { column: "Name" })).toBe("Nach Name sortieren");
    expect(t("loginScreen.attemptsRemaining", { count: 1 })).toBe("Noch 1 Versuch");
    expect(t("loginScreen.attemptsRemaining", { count: 3 })).toBe("Noch 3 Versuche");
  });

  it("takes a regional tag as its language", () => {
    expect(createUiTranslate("de-AT")("dialog.close")).toBe("Schließen");
  });

  it("falls back to English for a language the kit does not have", () => {
    expect(createUiTranslate("fr")("dialog.close")).toBe("Close");
    expect(createUiTranslate("en")("loginScreen.title", { productName: "Fundus" })).toBe("Sign in to Fundus");
  });
});
