import type { IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { WebhookTargetInput } from "../interfaces/WebhookTargetInput.ts";
import { assertEnabledEventTypes } from "./assertEnabledEventTypes.ts";
import { assertWebhookTarget } from "./assertWebhookTarget.ts";

/**
 * The checks before a subscription is created or changed, in this order:
 * `platform.manage_webhooks` (`403`), then a usable URL and event types
 * (`assertWebhookTarget`, `422`), then the products of the event types
 * enabled for the tenant (`assertEnabledEventTypes`, `422`).
 *
 * @param context - The request.
 * @param tenantId - The subscribing tenant.
 * @param attributes - The URL and the event types, as far as they are given.
 * @returns Nothing, or the first refusal.
 */
export async function assertSubscriptionAttributes(
  context: RequestContext,
  tenantId: string,
  attributes: WebhookTargetInput,
): Promise<IResult<void, RequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_webhooks" });
  if (!permitted.isOk) return permitted;
  const target = assertWebhookTarget(context, attributes);
  if (!target.isOk) return target;
  return assertEnabledEventTypes(context, { tenantId, eventTypes: attributes.eventTypes });
}
