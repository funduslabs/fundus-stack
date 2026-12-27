import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { listWebhookSubscriptions } from "./listWebhookSubscriptions.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListWebhookSubscriptionsRequest } from "../interfaces/IListWebhookSubscriptionsRequest.ts";

/**
 * `GET /webhook-subscriptions`: a page of the organization's subscriptions.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function listWebhookSubscriptionsHandler(
  context: IRequestContext,
  input: IListWebhookSubscriptionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listWebhookSubscriptions(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((subscription) =>
        applySparseFieldsets({ resource: toWebhookSubscriptionResource(context, subscription), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
