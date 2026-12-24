import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * The demo mark of a tenant and its end date as the resources and the events
 * of the tenant carry them; without `expiresAt` for a tenant that is no demo.
 *
 * @param tenant - The stored tenant.
 * @returns The attributes `isDemo` and `expiresAt`.
 */
export function demoAttributesOf(tenant: ITenant): { readonly isDemo: boolean; readonly expiresAt?: string } {
  return {
    isDemo: tenant.isDemo,
    ...(tenant.expiresAt === null ? {} : { expiresAt: tenant.expiresAt.toISOString() }),
  };
}
