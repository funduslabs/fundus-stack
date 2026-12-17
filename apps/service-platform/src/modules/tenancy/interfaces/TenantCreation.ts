import type { Tenant } from "../../../interfaces/Tenant.ts";

/**
 * The result of creating a tenant inside its transaction: the tenant and
 * the token of its owner invitation, or a slug or an address that is taken.
 */
export type TenantCreation =
  | { readonly kind: "created"; readonly tenant: Tenant; readonly invitationToken: string }
  | { readonly kind: "taken" };
