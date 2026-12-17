/** A write: its method and path, and its options. */
export interface IWriteRequest {
  /** The method of the write. */
  readonly method: "POST" | "PATCH" | "DELETE";
  /** The path of the resource or collection. */
  readonly path: string;
  /** The JSON:API request document. */
  readonly body?: unknown;
  /** The resource's `ETag`, sent as `If-Match`. */
  readonly etag?: string | undefined;
  /** Sends a new `Idempotency-Key`, for `POST`s that create or send something. */
  readonly isIdempotent?: boolean;
}
