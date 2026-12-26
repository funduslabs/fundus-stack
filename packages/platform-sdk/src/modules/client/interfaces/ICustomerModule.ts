import type { components } from "../../../generated/v1.ts";

/** A customer module of the organisation (`customer-modules`). */
export type ICustomerModule = { readonly id: string } & Readonly<
  components["schemas"]["CustomerModulesAttributes"]
>;
