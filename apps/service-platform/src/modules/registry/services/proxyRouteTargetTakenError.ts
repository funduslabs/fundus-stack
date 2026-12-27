import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `conflict` of a target the service already has a proxy route to.
 *
 * @returns The error, pointing at the `target` attribute.
 */
export function proxyRouteTargetTakenError(): IRequestError {
  return {
    code: "conflict",
    detail: "The service already has a proxy route to this target.",
    source: { pointer: "/data/attributes/target" },
  };
}
