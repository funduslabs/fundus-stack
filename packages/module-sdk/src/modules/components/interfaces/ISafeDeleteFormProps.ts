import type { RefObject } from "react";
import type { ISafeDeleteDialogProps } from "./ISafeDeleteDialogProps.ts";

/** Props of the content of a `SafeDeleteDialog`. */
export interface ISafeDeleteFormProps extends Omit<
  ISafeDeleteDialogProps,
  "open" | "onOpenAutoFocus" | "onCloseAutoFocus"
> {
  /** The field for the word, to focus it when the dialog opens. */
  readonly inputRef: RefObject<HTMLInputElement | null>;
}
