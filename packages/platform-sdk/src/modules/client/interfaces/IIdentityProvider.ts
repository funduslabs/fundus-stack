import type { components } from "../../../generated/v1.ts";

/** An OIDC identity provider of the organisation (`identity-providers`), never with its client secret. */
export type IIdentityProvider = { readonly id: string } & Readonly<
  components["schemas"]["IdentityProvidersAttributes"]
>;
