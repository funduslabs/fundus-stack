import type { IRequestError } from "@fundusstack/server";

/**
 * The `409` `conflict` of a target the service already has a gateway route to.
 */
export function gatewayRouteTargetTakenError(): IRequestError {
  return {
    code: "conflict",
    detail: "The service already has a gateway route to this target.",
    source: { pointer: "/data/attributes/target" },
  };
}
