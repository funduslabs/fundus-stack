import type { RequestContext } from "../interfaces/RequestContext.ts";

/**
 * The issuer of the JWT of an operator, `https://<operator-address>/`
 * (policy § 9.6 (1)), with the scheme of the public addresses
 * (`publicScheme`), like the issuer of a tenant (`tenantIssuerOf`).
 * `undefined` without an operator address.
 */
export function operatorIssuerOf(context: Pick<RequestContext, "config">): string | undefined {
  const { operatorAddress } = context.config;
  return operatorAddress === undefined ? undefined : `${context.config.publicScheme}://${operatorAddress}/`;
}
