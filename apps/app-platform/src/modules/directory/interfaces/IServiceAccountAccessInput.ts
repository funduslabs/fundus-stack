/** The roles and permissions a new service account gets. */
export interface IServiceAccountAccessInput {
  /** The account's id. */
  readonly serviceAccountId: string;
  /** The ids of the roles. */
  readonly roleIds: readonly string[];
  /** The ids of the permissions. */
  readonly permissionIds: readonly string[];
}
