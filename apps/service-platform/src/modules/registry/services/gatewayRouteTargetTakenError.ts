import type { RequestError } from "@fundusstack/server";

/**
 * The `409` `conflict` of a target the service already has a gateway route to.
 */
export function gatewayRouteTargetTakenError(): RequestError {
  return {
    code: "conflict",
    detail: "The service already has a gateway route to this target.",
    source: { pointer: "/data/attributes/target" },
  };
}
