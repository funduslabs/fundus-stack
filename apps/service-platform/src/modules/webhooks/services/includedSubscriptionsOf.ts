import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { IncludedSubscriptionsInput } from "../interfaces/IncludedSubscriptionsInput.ts";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { findWebhookSubscriptionsByIds } from "../repositories/findWebhookSubscriptionsByIds.ts";

/**
 * The subscriptions of deliveries as included resources, each once.
 */
export async function includedSubscriptionsOf(
  context: RequestContext,
  input: IncludedSubscriptionsInput,
): Promise<JsonApiResource[]> {
  const subscriptionIds = [...new Set(input.deliveries.map((delivery) => delivery.subscriptionId))];
  const subscriptions = await findWebhookSubscriptionsByIds(input.transaction, { subscriptionIds });
  return subscriptions.map((subscription) => toWebhookSubscriptionResource(context, subscription));
}
