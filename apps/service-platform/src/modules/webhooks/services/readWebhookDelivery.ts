import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { parseInclude, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDeliveryResult } from "../interfaces/IDeliveryResult.ts";
import type { IReadWebhookDeliveryArgs } from "../interfaces/IReadWebhookDeliveryArgs.ts";
import { findWebhookDelivery } from "../repositories/findWebhookDelivery.ts";
import { DELIVERY_INCLUDES } from "./DELIVERY_INCLUDES.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";
import { includedSubscriptionsOf } from "./includedSubscriptionsOf.ts";

/**
 * Reads one kept delivery of the organization, with its subscription when
 * `include=subscription`. Needs
 * `platform.manage_webhooks` (`403`); a missing or purged delivery is `404`.
 *
 * @param context - The request.
 * @param input - The delivery and `include`.
 * @returns The delivery and its included subscription, or why it was refused.
 */
export async function readWebhookDelivery(
  context: IRequestContext,
  input: IReadWebhookDeliveryArgs,
): Promise<IResult<IDeliveryResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const include = parseInclude({ value: input.include, allowed: DELIVERY_INCLUDES });
  if (!include.isOk) return include;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_webhooks" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const delivery = await findWebhookDelivery(transaction, {
        deliveryId: input.deliveryId,
        createdAfter: deliveryRetentionStartOf(),
      });
      if (delivery === undefined) return err(notFoundError("The webhook delivery"));
      const included = include.value.includes("subscription")
        ? await includedSubscriptionsOf(context, { transaction, deliveries: [delivery] })
        : [];
      return ok({ delivery, included });
    },
  });
}
