import type { Tenant } from "../../../interfaces/Tenant.ts";

/**
 * Where a sign-in, a session or an authenticator app belongs: a tenant
 * (users) or the operator partition (operators, which belong to no tenant).
 */
export type SignInRealm = { readonly kind: "user"; readonly tenant: Tenant } | { readonly kind: "operator" };
