/**
 * The access relationships of one subject for a document, and the ids of
 * the roles and permissions they name, to include once each.
 */
export interface IAccessLinkage {
  /** `roles`, `permissions` and `effectivePermissions` linkage, as requested. */
  readonly linkage: Readonly<Record<string, unknown>>;
  /** Ids of the roles named. */
  readonly roleIds: readonly string[];
  /** Ids of the permissions named. */
  readonly permissionIds: readonly string[];
}
