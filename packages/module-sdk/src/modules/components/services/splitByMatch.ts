/**
 * Splits a text at every match of a search, in any case. The matches are
 * the parts at the odd positions; joined, the parts are the text again.
 *
 * @param text The text.
 * @param search The searched text as typed; spaces around it do not count.
 * @returns The parts, just the text when nothing matches or the search is empty.
 */
export function splitByMatch(text: string, search: string): readonly string[] {
  const searched = search.trim();
  if (searched === "") return [text];
  const escaped = searched.replace(/[\\^$.*+?()[\]{}|/]/gu, String.raw`\$&`);
  return text.split(new RegExp(`(${escaped})`, "giu"));
}
