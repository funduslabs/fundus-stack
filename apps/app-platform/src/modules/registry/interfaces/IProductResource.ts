/** A product as `GET /organization/products` lists it. */
export interface IProductResource {
  /** The slug of the product. */
  readonly id: string;
  /** What the platform says about the product. */
  readonly attributes: {
    /** The name in English. */
    readonly name?: string;
    /** The name by language. */
    readonly localizedName?: Readonly<Record<string, string>>;
    /** What the product does, in English. */
    readonly description?: string;
    /** The product's page on the public website. */
    readonly websiteUrl?: string;
    /** Whether the platform can serve the product. */
    readonly status?: "available" | "incompatible" | "unreachable";
    /** Whether the product is enabled for the organization. */
    readonly isEnabled?: boolean;
    /** Why the product is off, for the owner and the admins, in English. */
    readonly statusReason?: string;
  };
}
