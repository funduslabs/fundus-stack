import type { IFakeTenant } from "../interfaces/IFakeTenant.ts";

/**
 * Whether the product is enabled for an organisation.
 */
export function hasEnabledProduct(tenant: IFakeTenant | undefined): boolean {
  return tenant?.isEnabled === true;
}
