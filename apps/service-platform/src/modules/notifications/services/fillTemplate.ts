import type { ILocalizedText } from "@fundusstack/platform-sdk/manifest";

/** A `{field}` placeholder of a template. */
const PLACEHOLDER = /\{([A-Za-z][A-Za-z0-9_]*)\}/gu;

/**
 * A template in every language with its `{field}` placeholders filled from
 * the event's `data`; a field that is no string, number or boolean is left
 * empty.
 *
 * @param template - The text of the manifest in every language, with placeholders.
 * @param data - The event's `data`, whose fields fill the placeholders.
 * @returns The filled text in every language of the template.
 */
export function fillTemplate(template: ILocalizedText, data: unknown): ILocalizedText {
  const fields = new Map(typeof data === "object" && data !== null ? Object.entries(data) : []);
  const filled = (text: string): string =>
    text.replaceAll(PLACEHOLDER, (_placeholder, name: string) => {
      const value: unknown = fields.get(name);
      return ["string", "number", "boolean"].includes(typeof value) ? String(value) : "";
    });
  return {
    ...Object.fromEntries(Object.entries(template).map(([language, text]) => [language, filled(text)])),
    en: filled(template.en),
    de: filled(template.de),
  };
}
