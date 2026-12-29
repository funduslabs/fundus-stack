import { useRef, useState } from "react";
import type { ISteadySearch } from "../interfaces/ISteadySearch.ts";

/**
 * A search in a dialog that is as high as its list: while something is searched, the list keeps the height it had
 * on the screen before, so that the dialog does not jump with every letter.
 *
 * @returns The search and the props of the element around the list.
 */
export function useSteadySearch(): ISteadySearch {
  const list = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [minHeight, setMinHeight] = useState<number>();
  function changeSearch(next: string): void {
    if (search === "") setMinHeight(visibleHeightOf(list.current));
    if (next === "") setMinHeight(undefined);
    setSearch(next);
  }
  return { search, setSearch: changeSearch, list: { ref: list, style: { minHeight } } };
}

/** The height of a list, but no more than fits into the element that scrolls it, beside its padding. */
function visibleHeightOf(list: HTMLElement | null): number | undefined {
  const frame = list?.parentElement;
  if (!list || !frame) return undefined;
  const padding = frame.scrollHeight - list.offsetHeight;
  return Math.min(list.offsetHeight, frame.clientHeight - padding);
}
