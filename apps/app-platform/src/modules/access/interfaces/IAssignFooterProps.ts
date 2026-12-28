import type { ReactNode } from "react";

/** Props of `AssignFooter`. */
export interface IAssignFooterProps {
  /** Whether the assignment is being sent. */
  readonly isPending: boolean;
  /** Whether nothing is chosen yet; the submit waits. */
  readonly isEmpty: boolean;
  /** How much is chosen, on the left: a `SelectionSummary`. */
  readonly summary?: ReactNode;
  /** Closes the dialog. */
  readonly onCancel: () => void;
}
