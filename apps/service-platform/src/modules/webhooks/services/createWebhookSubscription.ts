import { createWebhookSecret } from "@fundusstack/events-server";
import { createUuidV7 } from "@fundusstack/core";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CreatedWebhookSubscription } from "../interfaces/CreatedWebhookSubscription.ts";
import type { CreateWebhookSubscriptionInput } from "../interfaces/CreateWebhookSubscriptionInput.ts";
import { insertWebhookSubscription } from "../repositories/insertWebhookSubscription.ts";
import { assertEnabledEventTypes } from "./assertEnabledEventTypes.ts";
import { assertWebhookTarget } from "./assertWebhookTarget.ts";
import { webhookSecretBindingOf } from "./webhookSecretBindingOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Subscribes an endpoint of the organization to event types with a new
 * signing secret and emits `platform.webhook_subscription.created`. Needs
 * `platform.manage_webhooks` (`403`); an unusable URL (see
 * `assertWebhookTarget`) or event type is `422`.
 */
export async function createWebhookSubscription(
  context: RequestContext,
  input: CreateWebhookSubscriptionInput,
): Promise<CreatedWebhookSubscription> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_webhooks" }));
  assertWebhookTarget(context, input);
  await assertEnabledEventTypes(context, { tenantId, eventTypes: input.eventTypes });
  const secret = createWebhookSecret();
  const status = input.status ?? "active";
  const keyRing = await context.dataKeys.keyRingOf(tenantId);
  const subscription = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const id = createUuidV7();
      const created = await insertWebhookSubscription(transaction, {
        id,
        url: input.url,
        description: input.description ?? null,
        eventTypes: input.eventTypes,
        status,
        disabledReason: status === "disabled" ? "manual" : null,
        secret: orThrowHttpError(
          encryptSecret({
            keyRing,
            plaintext: secret,
            associatedData: webhookSecretBindingOf(tenantId, id),
          }),
        ),
      });
      await emitEvent(transaction, {
        type: "platform.webhook_subscription.created",
        actor: principalActorOf(context),
        data: { webhookSubscriptionId: created.id },
      });
      return created;
    },
  });
  return { subscription, secret };
}
