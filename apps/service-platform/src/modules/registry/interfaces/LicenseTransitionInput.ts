import type { LicensesUpdateDocument } from "../../../generated/interfaces/LicensesUpdateDocument.ts";
import type { ProductConfig } from "../../../shared/products/index.ts";
import type { License } from "./License.ts";

/**
 * What `licenseTransitionOf` decides on.
 */
export interface LicenseTransitionInput {
  /** The license as it is. */
  readonly license: License;
  /** The requested attributes. */
  readonly attributes: LicensesUpdateDocument["data"]["attributes"];
  /** The product's configuration, for its plans. */
  readonly product: ProductConfig;
  /** The moment of the change. */
  readonly now: Date;
  /** Days the product keeps the data after expiry (`licensing.dataRetentionDays`). */
  readonly dataRetentionDays: number;
}
