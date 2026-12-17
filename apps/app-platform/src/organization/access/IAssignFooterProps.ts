/** Props of `AssignFooter`. */
export interface IAssignFooterProps {
  /** Whether the assignment is being sent. */
  readonly isPending: boolean;
  /** Whether nothing is chosen yet; the submit waits. */
  readonly isEmpty: boolean;
  /** Closes the dialog. */
  readonly onCancel: () => void;
}
