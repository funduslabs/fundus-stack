import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";

/**
 * Whether the request's principal may see and block the organization's
 * applications (`platform.manage_applications`).
 */
export function canManageApplications(context: RequestContext): Promise<boolean> {
  return hasTenantPermission(context, { permission: "platform.manage_applications" });
}
