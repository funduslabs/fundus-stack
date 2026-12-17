/** A resource as read, with the `ETag` that a change of it must match. */
export interface IVersioned<TAttributes> {
  /** The attributes of the resource. */
  readonly attributes: TAttributes;
  /** Its `ETag`. */
  readonly etag: string;
}
