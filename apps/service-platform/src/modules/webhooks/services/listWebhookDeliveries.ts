import { type IResult, ok } from "@fundusstack/core";
import { parseFilters, parseInclude, readListPage, type RequestError } from "@fundusstack/server";
import type { ListWebhookDeliveriesQuery } from "../interfaces/ListWebhookDeliveriesQuery.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeliveryPage } from "../interfaces/DeliveryPage.ts";
import { deliverySortValueOf } from "./deliverySortValueOf.ts";
import { listWebhookDeliveryRows } from "../repositories/listWebhookDeliveryRows.ts";
import { deliveryIncludes } from "./deliveryIncludes.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";
import { includedSubscriptionsOf } from "./includedSubscriptionsOf.ts";

/**
 * Lists the kept deliveries of the organization (`durations.webhookRetention`),
 * filtered by subscription, status and event type, sorted and paged; by
 * default newest first; `include=subscription` adds their subscriptions.
 * Needs
 * `platform.manage_webhooks` (`403`).
 *
 * @param context - The request.
 * @param query - The query of the request.
 * @returns The page and its included subscriptions, or why it was refused.
 */
export async function listWebhookDeliveries(
  context: RequestContext,
  query: ListWebhookDeliveriesQuery,
): Promise<IResult<DeliveryPage, RequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const include = parseInclude({ value: query.include, allowed: deliveryIncludes });
  if (!include.isOk) return include;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_webhooks" });
  if (!permitted.isOk) return permitted;
  const filters = parseFilters(query);
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const page = await readListPage({
        query,
        sortable: ["createdAt"],
        defaultSort: [{ field: "createdAt", direction: "descending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) =>
          listWebhookDeliveryRows(transaction, {
            subscriptionIds: filters["subscription"] ?? [],
            statuses: filters["status"] ?? [],
            eventTypes: filters["eventType"] ?? [],
            createdAfter: deliveryRetentionStartOf(context),
            ...request,
          }),
        valueOf: deliverySortValueOf,
      });
      if (!page.isOk) return page;
      const included = include.value.includes("subscription")
        ? await includedSubscriptionsOf(context, { transaction, deliveries: page.value.rows })
        : [];
      return ok({ page: page.value, included });
    },
  });
}
