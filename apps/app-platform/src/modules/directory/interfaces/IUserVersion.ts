/** A user as the admin saw them when deciding on a change. */
export interface IUserVersion {
  /** The user's id. */
  readonly id: string;
  /** The user's name, for the toast. */
  readonly name: string;
  /** The `ETag` of the user. */
  readonly etag: string | undefined;
}
