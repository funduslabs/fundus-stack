import type { IListLinks } from "./IListLinks.ts";
import type { IJsonApiResource } from "./IJsonApiResource.ts";

/**
 * A JSON:API document with a page of resources.
 */
export interface ICollectionDocument {
  /** The resources of the page. */
  readonly data: readonly IJsonApiResource[];
  /** Related resources requested with `include`. */
  readonly included?: readonly IJsonApiResource[];
  /** `self`, and `next`/`prev` (`null` at the ends). */
  readonly links: IListLinks;
  /** How many resources all pages hold, when it was counted. */
  readonly meta?: { readonly page: { readonly total: number } };
}
