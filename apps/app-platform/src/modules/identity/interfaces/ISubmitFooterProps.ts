import type { ReactNode } from "react";
/** Props of `SubmitFooter`. */
export interface ISubmitFooterProps {
  /** The label of the button that submits the form. */
  readonly submitLabel: ReactNode;
  /** The form is being sent: the submit button spins, cancelling waits. */
  readonly isPending: boolean;
  /** The form cannot be sent yet. */
  readonly disabled?: boolean;
}
