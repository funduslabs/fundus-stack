import type { ReactNode } from "react";

/** Props of `SubmitButton`. */
export interface ISubmitButtonProps {
  /** The input is incomplete or the action is turned off. */
  readonly isDisabled: boolean;
  /** A request is in progress; the button shows a spinner. */
  readonly isPending: boolean;
  /** The text of the button. */
  readonly children: ReactNode;
}
