import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { parseFilters, toHttpError } from "@fundusstack/server";
import { parseInclude } from "../../../services/parseInclude.ts";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListWebhookDeliveriesQuery } from "../interfaces/ListWebhookDeliveriesQuery.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeliveryPage } from "../interfaces/DeliveryPage.ts";
import { deliverySortValueOf } from "./deliverySortValueOf.ts";
import { listWebhookDeliveryRows } from "../repositories/listWebhookDeliveryRows.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";
import { deliveryIncludes } from "./deliveryIncludes.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";
import { includedSubscriptionsOf } from "./includedSubscriptionsOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the kept deliveries of the organization (`durations.webhookRetention`),
 * filtered by subscription, status and event type, sorted and paged; by
 * default newest first; `include=subscription` adds their subscriptions.
 * Needs
 * `platform.manage_webhooks` (`403`).
 */
export async function listWebhookDeliveries(
  context: RequestContext,
  query: ListWebhookDeliveriesQuery,
): Promise<DeliveryPage> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const include = parseInclude({ value: query.include, allowed: deliveryIncludes });
  if (!(await canManageWebhooks(context))) throw toHttpError(permissionMissingError());
  const filters = parseFilters(query);
  return withTenantTransaction(context, {
    tenantId,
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
      const included = include.includes("subscription")
        ? await includedSubscriptionsOf(context, { transaction, deliveries: page.rows })
        : [];
      return { page, included };
    },
  });
}
