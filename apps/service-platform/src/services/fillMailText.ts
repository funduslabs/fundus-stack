/** A `{name}` placeholder of a mail text. */
const PLACEHOLDER = /\{([A-Za-z][A-Za-z0-9]*)\}/gu;

/**
 * A mail text with its `{name}` placeholders filled. The values stay text:
 * the HTML of the mail escapes them, so a name with markup in it shows as
 * that markup.
 *
 * @param template - The text, with placeholders.
 * @param values - The value of each placeholder; a missing one is left empty.
 * @returns The filled text.
 */
export function fillMailText(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replaceAll(PLACEHOLDER, (_placeholder, name: string) => String(values[name] ?? ""));
}
