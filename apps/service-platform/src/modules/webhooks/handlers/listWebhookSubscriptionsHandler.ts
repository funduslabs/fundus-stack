import { applySparseFieldsets, createCollectionDocument, parseFieldsets } from "@fundusstack/server";
import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { listWebhookSubscriptions } from "../services/listWebhookSubscriptions.ts";

/**
 * `GET /webhook/subscriptions`: a page of the organization's subscriptions.
 */
export const listWebhookSubscriptionsHandler: OperationHandler<"listWebhookSubscriptions"> = async (
  context,
  input,
) => {
  const page = await listWebhookSubscriptions(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((subscription) =>
        applySparseFieldsets({ resource: toWebhookSubscriptionResource(context, subscription), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
};
