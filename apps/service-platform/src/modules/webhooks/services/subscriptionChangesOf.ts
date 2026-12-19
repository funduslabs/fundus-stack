import type { IWebhookSubscriptionsUpdateDocument } from "../interfaces/IWebhookSubscriptionsUpdateDocument.ts";
import type { ISubscriptionUpdatePlan } from "../interfaces/ISubscriptionUpdatePlan.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";

/**
 * The columns an update document changes, and the names of the changed
 * attributes; attributes equal to the stored ones change nothing.
 * Disabling sets `disabledReason: manual`; enabling clears the reason and
 * the failure count.
 *
 * @param current - The subscription as stored.
 * @param attributes - The attributes of the update document.
 * @returns The changed columns and the names of the changed attributes.
 */
export function subscriptionChangesOf(
  current: IWebhookSubscription,
  attributes: IWebhookSubscriptionsUpdateDocument["data"]["attributes"],
): ISubscriptionUpdatePlan {
  const changed: string[] = [];
  const changes: Record<string, unknown> = {};
  if (attributes.url !== undefined && attributes.url !== current.url) {
    changes["url"] = attributes.url;
    changed.push("url");
  }
  if (attributes.description !== undefined && attributes.description !== current.description) {
    changes["description"] = attributes.description;
    changed.push("description");
  }
  if (
    attributes.eventTypes !== undefined &&
    JSON.stringify(attributes.eventTypes) !== JSON.stringify(current.eventTypes)
  ) {
    changes["eventTypes"] = attributes.eventTypes;
    changed.push("eventTypes");
  }
  if (attributes.status !== undefined && attributes.status !== current.status) {
    Object.assign(changes, statusChangesOf(attributes.status));
    changed.push("status");
  }
  return { changes, changed };
}

/**
 * The columns a change of the status sets: disabling records a manual
 * disabling, enabling clears the reason and the failure count.
 *
 * @param status - The new status.
 * @returns The columns and their values.
 */
function statusChangesOf(status: IWebhookSubscription["status"]): Record<string, unknown> {
  return status === "active"
    ? { status, disabledReason: null, consecutiveFailures: 0 }
    : { status, disabledReason: "manual" };
}
