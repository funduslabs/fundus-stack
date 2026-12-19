import type { IRegisteredProduct } from "./IRegisteredProduct.ts";

/**
 * The products of the installation, replaced as a whole whenever the
 * registry has read their manifests again.
 */
export interface IProductRegistry {
  /** Every configured product, in configuration order. */
  readonly products: readonly IRegisteredProduct[];
  /** The SpiceDB schema this replica wrote last; absent before the first write. */
  readonly schema?: string;
}
