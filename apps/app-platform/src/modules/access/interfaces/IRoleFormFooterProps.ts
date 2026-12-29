/** Props of `RoleFormFooter`. */
export interface IRoleFormFooterProps {
  /** Whether the role is created or renamed. */
  readonly mode: "create" | "edit";
  /** Whether it is being saved. */
  readonly isPending: boolean;
  /** Whether the name is empty or taken; the submit waits. */
  readonly isNameInvalid: boolean;
  /** How many permissions are chosen; shown for a new role. */
  readonly permissionCount: number;
  /** Closes the dialog. */
  readonly onCancel: () => void;
}
