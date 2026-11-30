import type { ListWebhookSubscriptionsQueryParameters } from "../../../generated/interfaces/ListWebhookSubscriptionsQueryParameters.ts";
import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { subscriptionSortValueOf } from "../mappers/subscriptionSortValueOf.ts";
import { listWebhookSubscriptionRows } from "../repositories/listWebhookSubscriptionRows.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";

/**
 * Lists the organization's subscriptions, filtered by status, sorted and
 * paged; by default oldest first. Without `platform.manage_webhooks` the
 * list is empty.
 */
export async function listWebhookSubscriptions(
  context: RequestContext,
  query: ListWebhookSubscriptionsQueryParameters,
): Promise<ListPage<WebhookSubscription>> {
  const tenantId = requestTenantOf(context).id;
  const permitted = await canManageWebhooks(context);
  const statuses = parseFilters(query)["status"] ?? [];
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) =>
          permitted ? listWebhookSubscriptionRows(transaction, { statuses, ...request }) : [],
        valueOf: subscriptionSortValueOf,
      }),
  });
}
