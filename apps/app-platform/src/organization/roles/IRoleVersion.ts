/** A role as read, to change it with `If-Match`. */
export interface IRoleVersion {
  /** The role's id. */
  readonly id: string;
  /** Its `ETag`, if the platform sent one. */
  readonly etag: string | undefined;
}
