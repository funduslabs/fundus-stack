import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ISubscriptionId } from "../interfaces/ISubscriptionId.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { findWebhookSubscription } from "../repositories/findWebhookSubscription.ts";

/**
 * Reads one subscription of the organization; needs
 * `platform.manage_webhooks` (`403`); a missing one is `404`.
 *
 * @param context - The request.
 * @param input - The subscription.
 * @returns The subscription, or why it was refused.
 */
export async function readWebhookSubscription(
  context: IRequestContext,
  input: ISubscriptionId,
): Promise<IResult<IWebhookSubscription, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_webhooks" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const subscription = await findWebhookSubscription(transaction, input);
      return subscription === undefined ? err(notFoundError("The webhook subscription")) : ok(subscription);
    },
  });
}
