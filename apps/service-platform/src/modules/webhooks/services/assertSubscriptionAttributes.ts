import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertHandedOver } from "../../../services/assertHandedOver.ts";
import { assertFeatureBeforeCall } from "../../../services/assertFeatureBeforeCall.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { IWebhookTarget } from "../interfaces/IWebhookTarget.ts";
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
  context: IRequestContext,
  tenantId: string,
  attributes: IWebhookTarget,
): Promise<IResult<void, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_webhooks" });
  if (!permitted.isOk) return permitted;
  const possible = assertHandedOver(context);
  if (!possible.isOk) return possible;
  const available = await assertFeatureBeforeCall(context, tenantId, "add_webhooks");
  if (!available.isOk) return available;
  const target = assertWebhookTarget(attributes);
  if (!target.isOk) return target;
  return assertEnabledEventTypes(context, { tenantId, eventTypes: attributes.eventTypes });
}
