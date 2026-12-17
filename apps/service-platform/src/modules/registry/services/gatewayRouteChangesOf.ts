import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import type { GatewayRouteUpdatePlan } from "../interfaces/GatewayRouteUpdatePlan.ts";
import type { GatewayRoutesUpdateDocument } from "../interfaces/GatewayRoutesUpdateDocument.ts";

/**
 * The columns an update document changes, and the names of the changed
 * attributes; values equal to the stored ones change nothing.
 */
export function gatewayRouteChangesOf(
  current: GatewayRoute,
  data: GatewayRoutesUpdateDocument["data"],
): GatewayRouteUpdatePlan {
  const attributes = data.attributes ?? {};
  const changed: string[] = [];
  const changes: Record<string, unknown> = {};
  for (const name of ["url", "certificateAuthority", "isEnabled"] as const) {
    const value = attributes[name];
    if (value !== undefined && value !== current[name]) {
      changes[name] = value;
      changed.push(name);
    }
  }
  return { changes, changed };
}
