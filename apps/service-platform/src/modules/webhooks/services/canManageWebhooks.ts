import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";

/**
 * Whether the request's principal may manage the organization's webhooks
 * (`platform.manage_webhooks`), which every webhook operation needs.
 */
export async function canManageWebhooks(context: RequestContext): Promise<boolean> {
  return orThrowHttpError(await hasTenantPermission(context, { permission: "platform.manage_webhooks" }));
}
