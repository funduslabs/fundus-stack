import type { components } from "../../../generated/v1.ts";

/** A customer service of the organisation (`customer-services`). */
export type ICustomerService = {
  readonly id: string;
  /** The service account that delivers its events, or `null`. */
  readonly serviceAccountId: string | null;
} & Readonly<components["schemas"]["CustomerServicesAttributes"]>;
