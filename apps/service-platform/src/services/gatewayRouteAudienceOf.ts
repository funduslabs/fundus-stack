import type { IGatewayRouteAudience } from "../interfaces/IGatewayRouteAudience.ts";

/** `<service>/<target>`: a slug of the installation and the name of a target. */
const ROUTE_AUDIENCE = /^([a-z][a-z0-9-]*)\/([a-z][a-z0-9-]{0,62})$/u;

/**
 * The service and target an audience names when it is the receiver of a
 * gateway route, `<service>/<target>` (policy 09 § 9.6 (2)); `undefined`
 * for every other audience.
 *
 * @param audience - The audience of a JWT.
 * @returns The service and the target, or `undefined`.
 */
export function gatewayRouteAudienceOf(audience: string): IGatewayRouteAudience | undefined {
  const match = ROUTE_AUDIENCE.exec(audience);
  if (match?.[1] === undefined || match[2] === undefined) return undefined;
  return { service: match[1], target: match[2] };
}
