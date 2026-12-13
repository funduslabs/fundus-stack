import type { FakeTenant } from "../interfaces/FakeTenant.ts";

/**
 * Whether the product is enabled for an organisation.
 */
export function hasEnabledProduct(tenant: FakeTenant | undefined): boolean {
  return tenant?.enabled === true;
}
