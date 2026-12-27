import type { IPlatformDatabase } from "../../../interfaces/IPlatformDatabase.ts";
import type { IFundusManifest } from "@fundusstack/platform-sdk/manifest";
import type { IKnownProduct } from "../../../interfaces/IKnownProduct.ts";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import type { IRefreshProductsArgs } from "./IRefreshProductsArgs.ts";

/**
 * What `writeProductSchema` writes the schema for.
 */
export interface IWriteProductSchemaArgs {
  /** The connection of the refresh, which holds its lock (`withJobLock`). */
  readonly database: IPlatformDatabase;
  /** The products with the manifests just read (or kept). */
  readonly products: readonly IRegisteredProduct[];
  /** The products another replica still registers, which stay in the schema (`leavingProductsOf`). */
  readonly leaving: readonly IKnownProduct[];
  /** The slugs of the products the registry stored that no replica registers any more. */
  readonly removedSlugs: readonly string[];
  /** The writes of the other modules, for what the tenants hold of removed products. */
  readonly operations: IRefreshProductsArgs;
  /** The manifests stored before, by slug. */
  readonly stored: ReadonlyMap<string, IFundusManifest>;
}
