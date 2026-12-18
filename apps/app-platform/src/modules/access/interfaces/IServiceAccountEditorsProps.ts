import type { IDirectAssignment, IPermission, IRole } from "@fundusstack/platform-sdk";

/** Props of `ServiceAccountEditors`. */
export interface IServiceAccountEditorsProps {
  /** The id of the service account. */
  readonly serviceAccountId: string;
  /** Every role of the organisation, read so far. */
  readonly roles: readonly IRole[];
  /** Every permission of the organisation, read so far. */
  readonly permissions: readonly IPermission[];
  /** The roles the account holds directly. */
  readonly assignedRoles: readonly IDirectAssignment[];
  /** The permissions the account holds directly. */
  readonly assignedPermissions: readonly IDirectAssignment[];
  /** Whether the user may give and take. */
  readonly canManage: boolean;
}
