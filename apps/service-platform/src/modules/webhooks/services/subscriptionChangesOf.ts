import type { IWebhookSubscriptionsUpdateDocument } from "../interfaces/IWebhookSubscriptionsUpdateDocument.ts";
import type { ISubscriptionUpdatePlan } from "../interfaces/ISubscriptionUpdatePlan.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";

/**
 * The columns an update document changes, and the names of the changed
 * attributes; attributes equal to the stored ones change nothing.
 * Disabling sets `disabledReason: manual`; enabling clears the reason and
 * the failure count.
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
    changes["status"] = attributes.status;
    changes["disabledReason"] = attributes.status === "disabled" ? "manual" : null;
    if (attributes.status === "active") changes["consecutiveFailures"] = 0;
    changed.push("status");
  }
  return { changes, changed };
}
