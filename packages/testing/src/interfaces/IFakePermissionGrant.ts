/**
 * Input of `grantPermission`.
 */
export interface IFakePermissionGrant {
  /** The principal that receives it. */
  readonly principalId: string;
  /** The permission id, `<slug>.<name>`, e.g. `notes.use`. */
  readonly permission: string;
}
