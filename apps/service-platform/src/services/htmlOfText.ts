/** The characters HTML needs escaped in text. */
const ESCAPES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
} as const;

/** Text with the characters of `ESCAPES` escaped. */
function escape(value: string): string {
  return value.replaceAll(/[&<>"']/gu, (character) => ESCAPES[character] ?? character);
}

/**
 * The HTML of a plain-text mail: every paragraph (lines between empty lines)
 * a `<p>`, its lines joined by `<br>`, all text escaped. A plain stand-in
 * until the mails get their designed templates.
 *
 * @param text - The plain text.
 * @param language - The language of the mail, for `lang`.
 * @returns A complete HTML document.
 */
export function htmlOfText(text: string, language: string): string {
  const paragraphs = text
    .split(/\n\s*\n/u)
    .map((paragraph) => `<p>${paragraph.split("\n").map(escape).join("<br>")}</p>`);
  return `<!doctype html><html lang="${escape(language)}"><body>${paragraphs.join("")}</body></html>`;
}
