/** A product of the installation and whether it is enabled for the organization. */
export interface OrganizationProduct {
  readonly slug: string;
  readonly name: Readonly<Record<string, string>>;
  readonly description: string;
  /** Whether the platform can serve the product: `incompatible` versions and `unreachable` products cannot be loaded. */
  readonly status: "available" | "incompatible" | "unreachable";
  /** Whether the product is enabled for the organization. */
  readonly enabled: boolean;
  /** Why the product is off, or runs on its last valid manifest; only for the owner and the admins, in English. */
  readonly statusReason?: string;
}
