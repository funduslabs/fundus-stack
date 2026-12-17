/** A user's new status, sent against the version the admin saw. */
export interface IUserStatusChange {
  /** The new status. */
  readonly status: "active" | "deactivated";
  /** The `ETag` of the user the admin saw when deciding. */
  readonly etag: string | undefined;
}
