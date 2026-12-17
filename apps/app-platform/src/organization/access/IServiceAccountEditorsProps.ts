import type { DirectAssignment, Permission, Role } from "@fundusstack/platform-sdk";

/** Props of `ServiceAccountEditors`. */
export interface IServiceAccountEditorsProps {
  /** The id of the service account. */
  readonly serviceAccountId: string;
  /** Every role of the organisation, read so far. */
  readonly roles: readonly Role[];
  /** Every permission of the organisation, read so far. */
  readonly permissions: readonly Permission[];
  /** The roles the account holds directly. */
  readonly assignedRoles: readonly DirectAssignment[];
  /** The permissions the account holds directly. */
  readonly assignedPermissions: readonly DirectAssignment[];
  /** Whether the user may give and take. */
  readonly canManage: boolean;
}
