import { hasTenantPermission } from "../../../shared/authorization/hasTenantPermission.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * Whether the request's principal may manage the organization's webhooks
 * (`platform.manage_webhooks`), which every webhook operation needs.
 */
export function canManageWebhooks(context: RequestContext): Promise<boolean> {
  return hasTenantPermission(context, { permission: "platform.manage_webhooks" });
}
