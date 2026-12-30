import type { ReactNode } from "react";

/** Props of `SubmitButton`. */
export interface ISubmitButtonProps {
  /** The action is turned off. Not for a missing entry: the click says what is missing. */
  readonly isDisabled: boolean;
  /** A request is in progress; the button shows a spinner. */
  readonly isPending: boolean;
  /** The text of the button. */
  readonly children: ReactNode;
}
