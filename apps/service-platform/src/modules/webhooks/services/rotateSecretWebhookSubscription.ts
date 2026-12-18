import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { RotatedWebhookSecret } from "../interfaces/RotatedWebhookSecret.ts";
import type { SubscriptionIdInput } from "../interfaces/SubscriptionIdInput.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { updateWebhookSubscriptionRow } from "../repositories/updateWebhookSubscriptionRow.ts";
import { createEncryptedSecret } from "./createEncryptedSecret.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Gives a subscription a new signing secret and emits
 * `platform.webhook_subscription.secret_rotated`. The replaced secret keeps
 * signing alongside for `durations.webhookSecretOverlap`; one replaced
 * before stops at once. Needs
 * `platform.manage_webhooks` (`403`); a missing subscription is `404`.
 *
 * @param context - The request.
 * @param input - The subscription.
 * @returns The subscription and its new plain secret, or why the rotation was refused.
 */
export async function rotateSecretWebhookSubscription(
  context: RequestContext,
  input: SubscriptionIdInput,
): Promise<IResult<RotatedWebhookSecret, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_webhooks" });
  if (!permitted.isOk) return permitted;
  const secret = await createEncryptedSecret({ tenantId, subscriptionId: input.subscriptionId });
  if (!secret.isOk) return secret;
  const subscription = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await lockWebhookSubscription(transaction, input);
      if (current === undefined) return err(notFoundError("The webhook subscription"));
      const rotated = await updateWebhookSubscriptionRow(transaction, {
        subscriptionId: current.id,
        changes: {
          secret: secret.value.encrypted,
          previousSecret: current.secret,
          previousSecretExpiresAt: new Date(Date.now() + usePlatformConfig().durations.webhookSecretOverlap),
        },
      });
      if (!rotated.isOk) return rotated;
      await emitEvent(transaction, {
        type: "platform.webhook_subscription.secret_rotated",
        actor: principalActorOf(context),
        data: { webhookSubscriptionId: current.id },
      });
      return rotated;
    },
  });
  return subscription.isOk
    ? ok({ subscription: subscription.value, secret: secret.value.secret })
    : subscription;
}
