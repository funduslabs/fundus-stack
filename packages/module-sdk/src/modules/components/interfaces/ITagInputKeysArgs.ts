import type { ITagInputState } from "./ITagInputState.ts";

/** What the keys of a `TagInput` read and change. */
export interface ITagInputKeysArgs extends Pick<
  ITagInputState,
  | "search"
  | "isOpen"
  | "setIsOpen"
  | "matches"
  | "activeIndex"
  | "setActiveIndex"
  | "choose"
  | "canAddText"
  | "remove"
> {
  /** The values of the chosen options. */
  readonly values: readonly string[];
}
