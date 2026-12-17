/** A team as read, to change it with `If-Match`. */
export interface ITeamVersion {
  /** The team's id. */
  readonly id: string;
  /** Its `ETag`, if the platform sent one. */
  readonly etag: string | undefined;
}
