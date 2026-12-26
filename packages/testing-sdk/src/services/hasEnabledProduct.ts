import type { IFakeTenant } from "../interfaces/IFakeTenant.ts";

/**
 * Whether the product is enabled for an organisation.
 *
 * @param tenant - The organisation as the fake platform knows it; `undefined` for one it does not know.
 * @returns `true` only for a known organisation that enabled the product.
 */
export function hasEnabledProduct(tenant: IFakeTenant | undefined): boolean {
  return tenant?.isEnabled === true;
}
