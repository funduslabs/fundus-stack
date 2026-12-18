import { toHttpError } from "@fundusstack/server";
import { parseInclude } from "../../../services/parseInclude.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeliveryResult } from "../interfaces/DeliveryResult.ts";
import type { ReadDeliveryInput } from "../interfaces/ReadDeliveryInput.ts";
import { findWebhookDelivery } from "../repositories/findWebhookDelivery.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";
import { deliveryIncludes } from "./deliveryIncludes.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";
import { includedSubscriptionsOf } from "./includedSubscriptionsOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one kept delivery of the organization, with its subscription when
 * `include=subscription`. Needs
 * `platform.manage_webhooks` (`403`); a missing or purged delivery is `404`.
 */
export async function readWebhookDelivery(
  context: RequestContext,
  input: ReadDeliveryInput,
): Promise<DeliveryResult> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const include = parseInclude({ value: input.include, allowed: deliveryIncludes });
  if (!(await canManageWebhooks(context))) throw toHttpError(permissionMissingError());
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
  if (result === undefined) throw toHttpError(notFoundError("The webhook delivery"));
  return result;
}
