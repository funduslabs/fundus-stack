import { parseInclude } from "../../../http/serverReaders.ts";
import { notFoundError, permissionMissingError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DeliveryResult } from "../interfaces/DeliveryResult.ts";
import type { ReadDeliveryInput } from "../interfaces/ReadDeliveryInput.ts";
import { findWebhookDelivery } from "../repositories/findWebhookDelivery.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";
import { deliveryIncludes } from "./deliveryIncludes.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";
import { includedSubscriptionsOf } from "./includedSubscriptionsOf.ts";

/**
 * Reads one kept delivery of the organization, with its subscription when
 * `include=subscription`. A missing or purged delivery, or any without
 * `platform.manage_webhooks`, is `404`.
 */
export async function readWebhookDelivery(
  context: RequestContext,
  input: ReadDeliveryInput,
): Promise<DeliveryResult> {
  const tenantId = requestTenantOf(context).id;
  const include = parseInclude({ value: input.include, allowed: deliveryIncludes });
  if (!(await canManageWebhooks(context))) throw permissionMissingError();
  const result = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const delivery = await findWebhookDelivery(transaction, {
        deliveryId: input.deliveryId,
        createdAfter: deliveryRetentionStartOf(context),
      });
      if (delivery === undefined) return undefined;
      const included = include.includes("subscription")
        ? await includedSubscriptionsOf(context, { transaction, deliveries: [delivery] })
        : [];
      return { delivery, included };
    },
  });
  if (result === undefined) throw notFoundError("The webhook delivery");
  return result;
}
