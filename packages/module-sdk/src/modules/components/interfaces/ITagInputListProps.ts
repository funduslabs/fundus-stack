import type { ITagInputState } from "./ITagInputState.ts";

/** Props of the suggestions of a `TagInput`. */
export interface ITagInputListProps extends Pick<
  ITagInputState,
  "matches" | "activeIndex" | "setActiveIndex" | "choose"
> {
  /** The id of the list; the suggestions derive theirs from it. */
  readonly id: string;
  /** Shown when nothing matches. */
  readonly emptyText: string | undefined;
  /** Accessible name of the list when no label points to it. */
  readonly "aria-label": string | undefined;
  /** The id of the label of the field. */
  readonly "aria-labelledby": string | undefined;
}
