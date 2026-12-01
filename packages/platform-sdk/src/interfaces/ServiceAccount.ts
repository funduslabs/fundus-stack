import type { components } from "../openapi/v1.ts";

/** A service account of the organisation (`service-accounts`): its id and attributes. */
export type ServiceAccount = { readonly id: string } & Readonly<
  components["schemas"]["ServiceAccountsAttributes"]
>;
