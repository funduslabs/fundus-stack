import type { IOrganizationAddress } from "../interfaces/IOrganizationAddress.ts";

/**
 * Splits the host of an organization below a shared domain (`acme` and
 * `.example.com`).
 *
 * @param host The host.
 * @param baseDomain The shared domain, if any.
 * @returns The parts; the whole host if it is not below the domain.
 */
export function organizationAddressOf(host: string, baseDomain: string | undefined): IOrganizationAddress {
  const shared = `.${baseDomain ?? ""}`;
  if (baseDomain === undefined || !host.endsWith(shared)) return { own: host };
  return { own: host.slice(0, -shared.length), shared };
}
