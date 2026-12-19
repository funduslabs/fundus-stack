import type { IGatewayRoute } from "../../../interfaces/IGatewayRoute.ts";
import type { IGatewayRouteUpdatePlan } from "../interfaces/IGatewayRouteUpdatePlan.ts";
import type { IGatewayRoutesUpdateDocument } from "../interfaces/IGatewayRoutesUpdateDocument.ts";

/**
 * The columns an update document changes, and the names of the changed
 * attributes; values equal to the stored ones change nothing.
 *
 * @param current - The gateway route as stored.
 * @param data - The `data` of the update document; it may carry no attributes.
 * @returns The columns to set and the names of the attributes that change.
 */
export function gatewayRouteChangesOf(
  current: IGatewayRoute,
  data: IGatewayRoutesUpdateDocument["data"],
): IGatewayRouteUpdatePlan {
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
