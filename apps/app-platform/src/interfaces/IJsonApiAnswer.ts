/** The platform's answer: its document (none for `204`) and the resource's `ETag`. */
export interface IJsonApiAnswer<TDocument> {
  /** The document of the answer; `undefined` for `204`. */
  readonly document: TDocument | undefined;
  /** The resource's `ETag`, if the platform sent one. */
  readonly etag: string | undefined;
}
