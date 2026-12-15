import type { ICommandMenuItem } from "../interfaces/ICommandMenuItem.ts";

/** Text without case and diacritics, so "rolle" finds "Rollé". */
function normalized(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** The words of a text, normalized: "Rollé access" → `["rolle", "access"]`. */
function wordsOf(text: string): string[] {
  return normalized(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/**
 * Whether every word of the search starts a word of the item's label or
 * description, or is one of its keywords: "inv" finds "Invite user", "add"
 * finds an item with the keyword "add", "ad" does not.
 *
 * @param item An item of the `CommandMenu`.
 * @param search What the user typed.
 * @returns Whether the item matches.
 */
export function commandMenuMatches(item: ICommandMenuItem, search: string): boolean {
  const words = wordsOf(`${item.label} ${item.description ?? ""}`);
  const keywords = new Set((item.keywords ?? []).flatMap(wordsOf));
  return wordsOf(search).every(
    (typed) => keywords.has(typed) || words.some((word) => word.startsWith(typed)),
  );
}
