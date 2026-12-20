import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Whether an operator's JWT may be issued for the audience: the platform, or
 * a service of the operator address (`platform.operatorServices`) by its
 * slug. Nothing else: no product, customer service or gateway route, which
 * are reached through a tenant.
 *
 * @param audience - The `audience` of the token exchange.
 * @returns `true` for `platform` and the slug of an operator service.
 */
export function isOperatorAudience(audience: string): boolean {
  return (
    audience === "platform" ||
    usePlatformConfig().operatorServices.some((service) => service.slug === audience)
  );
}
