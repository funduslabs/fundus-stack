import type { IRolePermissionsDraft } from "./IRolePermissionsDraft.ts";

/** Props of `RolePermissionsActions`. */
export interface IRolePermissionsActionsProps {
  /** The permissions as the page edits them. */
  readonly draft: IRolePermissionsDraft;
  /** Whether the choice is being saved. */
  readonly isSaving: boolean;
  /** Saves the choice. */
  readonly onSave: () => void;
}
