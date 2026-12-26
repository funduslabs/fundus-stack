import type { IProductConfig } from "./IProductConfig.ts";
import type { IFundusManifest } from "@fundusstack/platform-sdk/manifest";
import type { IProductStatus } from "./IProductStatus.ts";

/**
 * A configured product as the registry knows it.
 */
export interface IRegisteredProduct {
  /** The product slug. */
  readonly slug: string;
  /** Its namespace in permissions, events and SpiceDB: the slug with `_` for `-`. */
  readonly namespace: string;
  /** Its entry in `fundus.config.yaml`. */
  readonly config: IProductConfig;
  /** The last manifest that fitted; kept while the product is unreachable, so it stays in use. */
  readonly manifest?: IFundusManifest;
  /** Whether it can be served now. */
  readonly status: IProductStatus;
  /** Why it is off, or why its last manifest is in use. */
  readonly reason?: string;
}
