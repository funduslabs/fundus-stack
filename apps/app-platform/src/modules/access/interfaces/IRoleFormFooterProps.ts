/** Props of `RoleFormFooter`. */
export interface IRoleFormFooterProps {
  /** Whether the role is created or renamed. */
  readonly mode: "create" | "edit";
  /** Whether it is being saved. */
  readonly isPending: boolean;
  /** Whether the name is empty; the submit waits. */
  readonly isEmpty: boolean;
  /** Closes the dialog. */
  readonly onCancel: () => void;
}
