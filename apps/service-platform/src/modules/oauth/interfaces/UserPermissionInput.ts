/**
 * A permission on a user (`view_credentials`, `manage_credentials`).
 */
export interface UserPermissionInput {
  /** The user. */
  readonly userId: string;
  /** The SpiceDB permission on `user:<id>`. */
  readonly permission: string;
}
