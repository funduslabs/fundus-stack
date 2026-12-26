import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IIncludedSubscriptionsOfArgs } from "../interfaces/IIncludedSubscriptionsOfArgs.ts";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { findWebhookSubscriptionsByIds } from "../repositories/findWebhookSubscriptionsByIds.ts";

/**
 * The subscriptions of deliveries as included resources, each once.
 *
 * @param context - The context of the request, passed on to the resource mapping.
 * @param input - The open tenant transaction and the deliveries shown.
 * @returns The `webhook-subscriptions` resources; deliveries to internal subscribers add none.
 */
export async function includedSubscriptionsOf(
  context: IRequestContext,
  input: IIncludedSubscriptionsOfArgs,
): Promise<IJsonApiResource[]> {
  const subscriptionIds = [
    ...new Set(
      input.deliveries.flatMap((delivery) =>
        delivery.subscriptionId === null ? [] : [delivery.subscriptionId],
      ),
    ),
  ];
  const subscriptions = await findWebhookSubscriptionsByIds(input.transaction, { subscriptionIds });
  return subscriptions.map((subscription) => toWebhookSubscriptionResource(context, subscription));
}
