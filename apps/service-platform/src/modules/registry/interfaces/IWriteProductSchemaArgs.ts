import type { IProductManifest } from "../../../interfaces/IProductManifest.ts";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";

/**
 * What `writeProductSchema` writes the schema for.
 */
export interface IWriteProductSchemaArgs {
  /** The products with the manifests just read (or kept). */
  readonly products: readonly IRegisteredProduct[];
  /** The manifests stored before, by slug. */
  readonly stored: ReadonlyMap<string, IProductManifest>;
}
