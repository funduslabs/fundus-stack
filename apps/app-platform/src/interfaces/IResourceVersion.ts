/** A resource of the organisation API as read, to change it with `If-Match`. */
export interface IResourceVersion {
  /** The resource's id. */
  readonly id: string;
  /** Its `ETag`, if the platform sent one. */
  readonly etag: string | undefined;
}
