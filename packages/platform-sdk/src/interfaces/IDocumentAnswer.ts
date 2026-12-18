/** A JSON:API document with one resource, as answered. */
export interface IDocumentAnswer {
  /** The resource object in `data`, unread. */
  readonly data: unknown;
  /** `meta` of the document, if any. */
  readonly meta: unknown;
  /** The `ETag` of the answer, if any. */
  readonly etag: string | null;
}
