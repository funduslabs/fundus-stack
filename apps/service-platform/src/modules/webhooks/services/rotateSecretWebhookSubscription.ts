import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import { assertFeatureBeforeCall } from "../../../services/assertFeatureBeforeCall.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IRotatedWebhookSecret } from "../interfaces/IRotatedWebhookSecret.ts";
import type { ISubscriptionId } from "../interfaces/ISubscriptionId.ts";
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
  context: IRequestContext,
  input: ISubscriptionId,
): Promise<IResult<IRotatedWebhookSecret, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_webhooks" });
  if (!permitted.isOk) return permitted;
  const available = await assertFeatureBeforeCall(context, tenantId, "add_webhooks");
  if (!available.isOk) return available;
  const secret = await createEncryptedSecret({ tenantId, subscriptionId: input.subscriptionId });
  if (!secret.isOk) return secret;
  const subscription = await runFeatureTransaction(context, {
    tenantId,
    feature: "add_webhooks",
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
