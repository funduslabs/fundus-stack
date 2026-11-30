import type { JsonApiResource } from "./JsonApiResource.ts";

/**
 * What {@link createCollectionDocument} needs.
 */
export interface CollectionDocumentInput {
  /** The resources of the page, in order. */
  readonly resources: readonly JsonApiResource[];
  /** The request URL; `self`, `next` and `prev` keep its other parameters. */
  readonly url: URL;
  /** Cursor of the last resource, when there is a next page. */
  readonly nextCursor?: string;
  /** Cursor of the first resource, when there is a previous page. */
  readonly previousCursor?: string;
  /** Related resources requested with `include`. */
  readonly included?: readonly JsonApiResource[];
}
