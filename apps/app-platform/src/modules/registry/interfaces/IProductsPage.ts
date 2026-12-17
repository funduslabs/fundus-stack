import type { IProductResource } from "./IProductResource.ts";

/** A page of `GET /organization/products`. */
export interface IProductsPage {
  /** The products of the page. */
  readonly data: readonly IProductResource[];
  /** The link to the next page; none on the last page. */
  readonly links?: {
    /** The next page's path, `null` or absent on the last page. */
    readonly next?: string | null;
  };
}
