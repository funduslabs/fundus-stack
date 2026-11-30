import type { ListWebhookDeliveriesQueryParameters } from "../../../generated/interfaces/ListWebhookDeliveriesQueryParameters.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DeliveryPage } from "../interfaces/DeliveryPage.ts";
import { deliverySortValueOf } from "../mappers/deliverySortValueOf.ts";
import { listWebhookDeliveryRows } from "../repositories/listWebhookDeliveryRows.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";
import { deliveryIncludes } from "./deliveryIncludes.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";
import { includedSubscriptionsOf } from "./includedSubscriptionsOf.ts";

/**
 * Lists the kept deliveries of the organization (`durations.webhookRetention`),
 * filtered by subscription, status and event type, sorted and paged; by
 * default newest first; `include=subscription` adds their subscriptions.
 * Without `platform.manage_webhooks` the list is empty.
 */
export async function listWebhookDeliveries(
  context: RequestContext,
  query: ListWebhookDeliveriesQueryParameters,
): Promise<DeliveryPage> {
  const tenantId = requestTenantOf(context).id;
  const include = parseInclude({ value: query.include, allowed: deliveryIncludes });
  const permitted = await canManageWebhooks(context);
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
          permitted
            ? listWebhookDeliveryRows(transaction, {
                subscriptionIds: filters["subscription"] ?? [],
                statuses: filters["status"] ?? [],
                eventTypes: filters["eventType"] ?? [],
                createdAfter: deliveryRetentionStartOf(context),
                ...request,
              })
            : [],
        valueOf: deliverySortValueOf,
      });
      const included = include.includes("subscription")
        ? await includedSubscriptionsOf(context, { transaction, deliveries: page.rows })
        : [];
      return { page, included };
    },
  });
}
