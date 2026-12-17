import { FundusError } from "@fundusstack/core";

/**
 * The `409` `conflict` of a target the service already has a gateway route to.
 */
export function gatewayRouteTargetTakenError(): FundusError {
  return new FundusError("conflict", "The service already has a gateway route to this target.", {
    status: 409,
    details: { source: { pointer: "/data/attributes/target" } },
  });
}
