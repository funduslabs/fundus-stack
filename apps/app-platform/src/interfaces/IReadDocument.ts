import type { IResourceObject } from "./IResourceObject.ts";

/** A JSON:API document with one resource, and its `ETag` for writes (`If-Match`). */
export interface IReadDocument<TAttributes> {
  /** The resource. */
  readonly data: IResourceObject<TAttributes>;
  /** Its `ETag`, if the platform sent one. */
  readonly etag: string | undefined;
}
