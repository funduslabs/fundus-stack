import type { Ref } from "react";
import type { ITagInputProps } from "./ITagInputProps.ts";
import type { ITagInputState } from "./ITagInputState.ts";

/** Props of the text field of a `TagInput`. */
export interface ITagInputTextProps extends Pick<
  ITagInputProps,
  "id" | "disabled" | "placeholder" | "aria-label"
> {
  /** The text and the suggestions. */
  readonly state: ITagInputState;
  /** The id of the list of the suggestions. */
  readonly listId: string;
  /** The text field, to move the focus to it. */
  readonly ref: Ref<HTMLInputElement>;
}
