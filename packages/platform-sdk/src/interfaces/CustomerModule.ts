import type { components } from "../openapi/v1.ts";

/** A customer module of the organisation (`customer-modules`). */
export type CustomerModule = { readonly id: string } & Readonly<
  components["schemas"]["CustomerModulesAttributes"]
>;
