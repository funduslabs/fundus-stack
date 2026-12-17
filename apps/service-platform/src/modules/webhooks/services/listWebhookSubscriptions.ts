import { permissionMissingError } from "../../../shared/authorization/permissionMissingError.ts";
import { parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import type { ListWebhookSubscriptionsQuery } from "../interfaces/ListWebhookSubscriptionsQuery.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { subscriptionSortValueOf } from "../mappers/subscriptionSortValueOf.ts";
import { listWebhookSubscriptionRows } from "../repositories/listWebhookSubscriptionRows.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";

/**
 * Lists the organization's subscriptions, filtered by status, sorted and
 * paged; by default oldest first. Needs
 * `platform.manage_webhooks` (`403`).
 */
export async function listWebhookSubscriptions(
  context: RequestContext,
  query: ListWebhookSubscriptionsQuery,
): Promise<ListPage<WebhookSubscription>> {
  const tenantId = requestTenantOf(context).id;
  if (!(await canManageWebhooks(context))) throw permissionMissingError();
  const statuses = parseFilters(query)["status"] ?? [];
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) => listWebhookSubscriptionRows(transaction, { statuses, ...request }),
        valueOf: subscriptionSortValueOf,
      }),
  });
}
