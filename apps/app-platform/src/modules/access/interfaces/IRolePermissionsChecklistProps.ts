import type { IRolePermissionsDraft } from "./IRolePermissionsDraft.ts";

/** Props of `RolePermissionsChecklist`. */
export interface IRolePermissionsChecklistProps {
  /** The permissions as the page edits them. */
  readonly draft: IRolePermissionsDraft;
  /** Locks every checkbox. */
  readonly disabled: boolean;
}
