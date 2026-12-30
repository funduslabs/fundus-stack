/** The tenant-wide permissions something of the host needs to be shown; hiding only, the API decides. */
export interface IPermissionNeeds {
  /** A permission it needs, e.g. `platform.manage_users`. */
  readonly permission?: string;
  /** Permissions of which it needs at least one. */
  readonly anyPermission?: readonly string[];
}
