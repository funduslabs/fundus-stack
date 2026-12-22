import type { ISecretSourceResource } from "./ISecretSourceResource.ts";

/** A secret source with the `ETag` a change needs. */
export interface ISourceDetail {
  /** The source. */
  readonly source: ISecretSourceResource;
  /** Its `ETag`. */
  readonly etag: string;
}
