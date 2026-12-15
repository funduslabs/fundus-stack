import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { listWebhookSubscriptions } from "../services/listWebhookSubscriptions.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListWebhookSubscriptionsRequest } from "../interfaces/ListWebhookSubscriptionsRequest.ts";

/**
 * `GET /webhook/subscriptions`: a page of the organization's subscriptions.
 */
export async function listWebhookSubscriptionsHandler(
  context: RequestContext,
  input: ListWebhookSubscriptionsRequest,
): Promise<OperationResult> {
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
}
