import type { IJsonApiResource } from "./IJsonApiResource.ts";

/**
 * What {@link createCollectionDocument} needs.
 */
export interface ICreateCollectionDocumentArgs {
  /** The resources of the page, in order. */
  readonly resources: readonly IJsonApiResource[];
  /** The request URL; `self`, `next` and `prev` keep its other parameters. */
  readonly url: URL;
  /** Cursor of the last resource, when there is a next page. */
  readonly nextCursor?: string;
  /** Cursor of the first resource, when there is a previous page. */
  readonly previousCursor?: string;
  /** Related resources requested with `include`. */
  readonly included?: readonly IJsonApiResource[];
}
