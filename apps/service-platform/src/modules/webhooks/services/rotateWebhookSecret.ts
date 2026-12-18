import { toHttpError } from "@fundusstack/server";
import { createWebhookSecret } from "@fundusstack/events-server";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { RotatedWebhookSecret } from "../interfaces/RotatedWebhookSecret.ts";
import type { SubscriptionIdInput } from "../interfaces/SubscriptionIdInput.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { updateWebhookSubscriptionRow } from "../repositories/updateWebhookSubscriptionRow.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";
import { webhookSecretBindingOf } from "./webhookSecretBindingOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Gives a subscription a new signing secret and emits
 * `platform.webhook_subscription.secret_rotated`. The replaced secret keeps
 * signing alongside for `durations.webhookSecretOverlap`; one replaced
 * before stops at once. Needs
 * `platform.manage_webhooks` (`403`); a missing subscription is `404`.
 */
export async function rotateWebhookSecret(
  context: RequestContext,
  input: SubscriptionIdInput,
): Promise<RotatedWebhookSecret> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  if (!(await canManageWebhooks(context))) throw toHttpError(permissionMissingError());
  const secret = createWebhookSecret();
  const keyRing = await context.dataKeys.keyRingOf(tenantId);
  const subscription = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await lockWebhookSubscription(transaction, input);
      if (current === undefined) return undefined;
      const rotated = await updateWebhookSubscriptionRow(transaction, {
        subscriptionId: current.id,
        changes: {
          secret: orThrowHttpError(
            encryptSecret({
              keyRing,
              plaintext: secret,
              associatedData: webhookSecretBindingOf(tenantId, current.id),
            }),
          ),
          previousSecret: current.secret,
          previousSecretExpiresAt: new Date(Date.now() + context.config.durations.webhookSecretOverlap),
        },
      });
      await emitEvent(transaction, {
        type: "platform.webhook_subscription.secret_rotated",
        actor: principalActorOf(context),
        data: { webhookSubscriptionId: current.id },
      });
      return rotated;
    },
  });
  if (subscription === undefined) throw toHttpError(notFoundError("The webhook subscription"));
  return { subscription, secret };
}
