import type { CSSProperties, Ref } from "react";

/** A search whose results keep the height of the whole list. */
export interface ISteadySearch {
  /** The text as typed. */
  readonly search: string;
  /** Changes the text. */
  readonly setSearch: (search: string) => void;
  /** For the element around the list, inside the part that scrolls. */
  readonly list: { readonly ref: Ref<HTMLDivElement>; readonly style: CSSProperties };
}
