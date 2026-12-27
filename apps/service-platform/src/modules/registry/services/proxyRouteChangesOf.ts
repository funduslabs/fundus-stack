import type { IProxyRoute } from "../../../interfaces/IProxyRoute.ts";
import type { IProxyRouteUpdatePlan } from "../interfaces/IProxyRouteUpdatePlan.ts";
import type { IProxyRoutesUpdateDocument } from "../interfaces/IProxyRoutesUpdateDocument.ts";

/**
 * The columns an update document changes, and the names of the changed
 * attributes; values equal to the stored ones change nothing.
 *
 * @param current - The proxy route as stored.
 * @param data - The `data` of the update document; it may carry no attributes.
 * @returns The columns to set and the names of the attributes that change.
 */
export function proxyRouteChangesOf(
  current: IProxyRoute,
  data: IProxyRoutesUpdateDocument["data"],
): IProxyRouteUpdatePlan {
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
