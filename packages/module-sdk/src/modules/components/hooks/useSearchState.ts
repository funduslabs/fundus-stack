import { useState } from "react";

/**
 * A search text that the caller may control: its own value wins, and every
 * change is reported.
 *
 * @param search The caller's value, if it controls the search.
 * @param onSearchChange Called with every new text.
 * @returns The current text and the function that changes it.
 */
export function useSearchState(
  search: string | undefined,
  onSearchChange: ((search: string) => void) | undefined,
): readonly [string, (next: string) => void] {
  const [ownSearch, setOwnSearch] = useState("");
  function changeSearch(next: string): void {
    setOwnSearch(next);
    onSearchChange?.(next);
  }
  return [search ?? ownSearch, changeSearch];
}
