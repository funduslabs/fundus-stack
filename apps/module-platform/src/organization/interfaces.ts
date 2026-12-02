import type { components, License } from "@funduslabs/platform-sdk";

/** A plan of a product: id, name, trial days and limits, from fundus.config.yaml. */
export type ProductPlan = components["schemas"]["ProductPlan"];

/** Statuses of a license; `trial`, `active` and `cancelled` give access (ADR G-0012 §12). */
export type LicenseStatus = NonNullable<License["status"]>;

/** A product offered to the organization and the organization's license of it, if any. */
export interface OrganizationProduct {
  readonly slug: string;
  readonly name: Readonly<Record<string, string>>;
  readonly description: string;
  readonly plans: readonly ProductPlan[];
  readonly defaultPlan: string | undefined;
  readonly license: License | undefined;
}
