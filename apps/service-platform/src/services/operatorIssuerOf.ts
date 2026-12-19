import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * The issuer of the JWT of an operator, `https://<operator-address>/`
 * (policy § 9.6 (1)), with the scheme of the public addresses
 * (`publicScheme`), like the issuer of a tenant (`tenantIssuerOf`).
 * `undefined` without an operator address.
 *
 * @returns The issuer, or `undefined`.
 */
export function operatorIssuerOf(): string | undefined {
  const { operatorAddress, publicScheme } = usePlatformConfig();
  return operatorAddress === undefined ? undefined : `${publicScheme}://${operatorAddress}/`;
}
