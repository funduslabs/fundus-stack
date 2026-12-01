import type { RegisteredProduct } from "../../../shared/products/index.ts";

/**
 * A product path a manifest declares as an OAuth protected resource.
 */
export interface OAuthResource {
  /** The product. */
  readonly product: RegisteredProduct;
  /** The path on the tenant origin, `/api/<slug><declared path>` with its parameters filled in. */
  readonly path: string;
}
