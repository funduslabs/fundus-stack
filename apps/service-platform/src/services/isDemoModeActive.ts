import type { ITenant } from "../interfaces/ITenant.ts";

/**
 * Whether the features that are off in demos are off for a tenant: only for
 * a demo, and only once its filling has ended. While a service fills it, only
 * invented people are in it.
 *
 * @param tenant - The stored mark and phase of the tenant.
 * @returns Whether the demo mode is active.
 */
export function isDemoModeActive(tenant: Pick<ITenant, "isDemo" | "phase">): boolean {
  return tenant.isDemo && tenant.phase !== "filling";
}
