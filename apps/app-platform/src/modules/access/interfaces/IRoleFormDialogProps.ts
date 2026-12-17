import type { IRoleCreation } from "./IRoleCreation.ts";
import type { IRoleDialogState } from "./IRoleDialogState.ts";
import type { IRoleEdit } from "./IRoleEdit.ts";

/** Props of `RoleFormDialog` and `RoleForm`: a role to create or to rename, and whether the dialog is open. */
export type IRoleFormDialogProps = (IRoleCreation | IRoleEdit) & IRoleDialogState;
