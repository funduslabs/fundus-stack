import type { components } from "../openapi/v1.ts";

/** An API token of a service account (`api-tokens`): its id and attributes, never its secret. */
export type ApiToken = { readonly id: string } & Readonly<components["schemas"]["ApiTokensAttributes"]>;
