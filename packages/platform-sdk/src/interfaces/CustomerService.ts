import type { components } from "../openapi/v1.ts";

/** A customer service of the organisation (`customer-services`). */
export type CustomerService = { readonly id: string } & Readonly<
  components["schemas"]["CustomerServicesAttributes"]
>;
