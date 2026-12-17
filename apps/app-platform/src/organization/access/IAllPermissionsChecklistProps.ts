import type { IPermissionChecklistProps } from "./IPermissionChecklistProps.ts";

/** Props of `AllPermissionsChecklist`: a checklist of every permission of the organisation. */
export type IAllPermissionsChecklistProps = Omit<IPermissionChecklistProps, "permissions">;
