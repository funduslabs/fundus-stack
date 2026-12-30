import type { ReactNode } from "react";

/** Props of `FormFooter`. */
export interface IFormFooterProps {
  /** The label of the button that sends the form. */
  readonly submit: ReactNode;
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
  /** Called when the user cancels. */
  readonly onCancel: () => void;
}
