import type { IProductConfig } from "../../../interfaces/IProductConfig.ts";
import type { IProductManifest } from "../../../interfaces/IProductManifest.ts";
import type { IManifestReading } from "./IManifestReading.ts";
import type { IStoredProduct } from "./IStoredProduct.ts";

/**
 * What decides a product's status after its manifest was read.
 */
export interface IRegisteredOutcomeOfArgs {
  /** The configured product. */
  readonly product: IProductConfig;
  /** What reading its manifest gave now. */
  readonly reading: IManifestReading;
  /** Its last accepted manifest, if it is still usable. */
  readonly stored: IProductManifest | undefined;
  /** What the registry stored about it last. */
  readonly previous: IStoredProduct | undefined;
  /** The version of this platform. */
  readonly platformVersion: string;
}
