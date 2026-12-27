import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, parseFilters, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IListWebhookSubscriptionsQuery } from "../interfaces/IListWebhookSubscriptionsQuery.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { subscriptionSortValueOf } from "./subscriptionSortValueOf.ts";
import { listWebhookSubscriptionRows } from "../repositories/listWebhookSubscriptionRows.ts";

/**
 * Lists the organization's subscriptions, filtered by status, sorted and
 * paged; by default oldest first. Needs
 * `platform.manage_webhooks` (`403`).
 *
 * @param context - The request.
 * @param query - The query of the request.
 * @returns The page, or why it was refused.
 */
export async function listWebhookSubscriptions(
  context: IRequestContext,
  query: IListWebhookSubscriptionsQuery,
): Promise<IResult<IListPage<IWebhookSubscription>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_webhooks" });
  if (!permitted.isOk) return permitted;
  const statuses = parseFilters(query)["status"] ?? [];
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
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
