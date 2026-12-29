import en from "../../components/locales/en/ui.json" with { type: "json" };
import de from "../../components/locales/de/ui.json" with { type: "json" };

/**
 * Every text of translation files that contains no inserted value, and those
 * of the components.
 *
 * @param translations The contents of the files, nested or flat.
 * @returns The texts.
 */
export function textsWithoutPlaceholder(translations: readonly object[]): ReadonlySet<string> {
  return new Set([en, de, ...translations].flatMap(textsOf));
}

/** The texts at any depth. */
function textsOf(value: unknown): string[] {
  if (typeof value === "string") return /\{\{|\$t\(/u.test(value) ? [] : [value];
  return typeof value === "object" && value !== null ? Object.values(value).flatMap(textsOf) : [];
}
