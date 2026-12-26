import type { IFundusManifest } from "@fundusstack/platform-sdk/manifest";

/**
 * The manifest of a customer service of a tenant.
 */
export interface ICustomerServiceManifest {
  /** Slug of the customer service, `x-…`. */
  readonly slug: string;
  /** Its last valid manifest. */
  readonly manifest: IFundusManifest;
}
