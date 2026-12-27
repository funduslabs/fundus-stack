import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDeleteWebhookSubscriptionArgs } from "../interfaces/IDeleteWebhookSubscriptionArgs.ts";
import { deleteWebhookSubscriptionRow } from "../repositories/deleteWebhookSubscriptionRow.ts";
import { lockCurrentSubscription } from "./lockCurrentSubscription.ts";

/**
 * Deletes a subscription with its delivery log and emits
 * `platform.webhook_subscription.deleted`. Needs
 * `platform.manage_webhooks` (`403`); a missing subscription is `404`, a stale `If-Match` `412`.
 *
 * @param context - The request.
 * @param input - The subscription and `If-Match`.
 * @returns Nothing, or why the deletion was refused.
 */
export async function deleteWebhookSubscription(
  context: IRequestContext,
  input: IDeleteWebhookSubscriptionArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_webhooks" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const current = await lockCurrentSubscription(context, transaction, input);
      if (!current.isOk) return current;
      await deleteWebhookSubscriptionRow(transaction, input);
      await emitEvent(transaction, {
        type: "platform.webhook_subscription.deleted",
        actor: principalActorOf(context),
        data: { webhookSubscriptionId: current.value.id },
      });
      return ok(undefined);
    },
  });
}
