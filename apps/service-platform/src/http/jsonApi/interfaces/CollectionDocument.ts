import type { ListLinks } from "../../../generated/interfaces/ListLinks.ts";
import type { JsonApiResource } from "./JsonApiResource.ts";

/**
 * A JSON:API document with a page of resources.
 */
export interface CollectionDocument {
  /** The resources of the page. */
  readonly data: readonly JsonApiResource[];
  /** Related resources requested with `include`. */
  readonly included?: readonly JsonApiResource[];
  /** `self`, and `next`/`prev` (`null` at the ends). */
  readonly links: ListLinks;
}
