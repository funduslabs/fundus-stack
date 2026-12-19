import type { ITenant } from "./ITenant.ts";

/**
 * Where a sign-in, a session or an authenticator app belongs: a tenant
 * (users) or the operator partition (operators, which belong to no tenant).
 */
export type ISignInRealm =
  | { readonly kind: "user"; readonly tenant: ITenant }
  | { readonly kind: "operator" };
