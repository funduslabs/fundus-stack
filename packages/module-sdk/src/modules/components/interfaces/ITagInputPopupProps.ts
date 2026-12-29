import type { RefObject } from "react";
import type { ITagInputProps } from "./ITagInputProps.ts";
import type { ITagInputState } from "./ITagInputState.ts";

/** Props of the popover with the suggestions of a `TagInput`. */
export interface ITagInputPopupProps extends Pick<ITagInputProps, "emptyText" | "popupSide" | "aria-label"> {
  /** The text and the suggestions. */
  readonly state: ITagInputState;
  /** The id of the list. */
  readonly listId: string;
  /** The box of the field: a click in it does not close the suggestions. */
  readonly box: RefObject<HTMLDivElement | null>;
}
