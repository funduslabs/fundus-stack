/**
 * Input of `grantPermission`.
 */
export interface FakePermissionGrant {
  /** The principal that receives it. */
  readonly principalId: string;
  /** The permission id, `<namespace>.<name>`, e.g. `notes.use`. */
  readonly permission: string;
}
