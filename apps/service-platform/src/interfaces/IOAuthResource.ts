import type { IRegisteredProduct } from "./IRegisteredProduct.ts";

/**
 * A product path a manifest declares as an OAuth protected resource.
 */
export interface IOAuthResource {
  /** The product. */
  readonly product: IRegisteredProduct;
  /** The path on the tenant origin, `/api/<slug>/<declared path>`. */
  readonly path: string;
}
