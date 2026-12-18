import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { parseFilters, toHttpError } from "@fundusstack/server";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import type { ListWebhookSubscriptionsQuery } from "../interfaces/ListWebhookSubscriptionsQuery.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { subscriptionSortValueOf } from "./subscriptionSortValueOf.ts";
import { listWebhookSubscriptionRows } from "../repositories/listWebhookSubscriptionRows.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the organization's subscriptions, filtered by status, sorted and
 * paged; by default oldest first. Needs
 * `platform.manage_webhooks` (`403`).
 */
export async function listWebhookSubscriptions(
  context: RequestContext,
  query: ListWebhookSubscriptionsQuery,
): Promise<ListPage<WebhookSubscription>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  if (!(await canManageWebhooks(context))) throw toHttpError(permissionMissingError());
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
