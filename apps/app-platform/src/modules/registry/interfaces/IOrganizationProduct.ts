/** A product of the installation and whether it is enabled for the organization. */
export interface IOrganizationProduct {
  /** The slug of the product. */
  readonly slug: string;
  /** The name of the product by language. */
  readonly name: Readonly<Record<string, string>>;
  /** What the product does. */
  readonly description: string;
  /** The product's page on the public website, when its manifest names one. */
  readonly websiteUrl?: string;
  /** Whether the platform can serve the product: `incompatible` versions and `unreachable` products cannot be loaded. */
  readonly status: "available" | "incompatible" | "unreachable";
  /** Whether the product is enabled for the organization. */
  readonly isEnabled: boolean;
  /** Why the product is off, or runs on its last valid manifest; only for the owner and the admins, in English. */
  readonly statusReason?: string;
}
