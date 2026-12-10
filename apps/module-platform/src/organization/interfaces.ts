import type { components, License } from "@funduslabs/platform-sdk";

/** A plan of a product: id, name, trial days and limits, from fundus.config.yaml. */
type ProductPlan = components["schemas"]["ProductPlan"];

/** Statuses of a license; `trial`, `active` and `cancelled` give access (ADR G-0012 §12). */
export type LicenseStatus = NonNullable<License["status"]>;

/** A product offered to the organization and the organization's license of it, if any. */
export interface OrganizationProduct {
  readonly slug: string;
  readonly name: Readonly<Record<string, string>>;
  readonly description: string;
  /** Whether the platform can serve the product: `incompatible` versions and `unreachable` products cannot be loaded. */
  readonly status: "available" | "incompatible" | "unreachable";
  readonly plans: readonly ProductPlan[];
  readonly defaultPlan: string | undefined;
  readonly license: License | undefined;
}

/** The products offered to the organization and where it asks for a license, if the installation says. */
export interface OrganizationProducts {
  readonly products: readonly OrganizationProduct[];
  /** `licensing.salesEmail` of the installation. */
  readonly salesEmail: string | undefined;
}
