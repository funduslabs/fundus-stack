import type { components } from "../../../generated/v1.ts";

/**
 * The outcome of a test of an identity provider (`identity-provider-tests`):
 * whether every check passed, and each check with whether it passed and,
 * when it failed, why (`unreachable`, `issuer_mismatch`, `no_signing_keys`, …).
 */
export type IIdentityProviderTest = { readonly id: string } & Readonly<
  components["schemas"]["IdentityProviderTestsAttributes"]
>;
