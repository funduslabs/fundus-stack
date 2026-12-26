import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ICreatedWebhookSubscription } from "../interfaces/ICreatedWebhookSubscription.ts";
import type { IWebhookSubscriptionAttributes } from "../interfaces/IWebhookSubscriptionAttributes.ts";
import { insertWebhookSubscription } from "../repositories/insertWebhookSubscription.ts";
import { assertSubscriptionAttributes } from "./assertSubscriptionAttributes.ts";
import { createEncryptedSecret } from "./createEncryptedSecret.ts";

/**
 * Subscribes an endpoint of the organization to event types with a new
 * signing secret and emits `platform.webhook_subscription.created`. Needs
 * `platform.manage_webhooks` (`403`); an unusable URL (see
 * `assertWebhookTarget`) or event type is `422`.
 *
 * @param context - The request.
 * @param input - The attributes of the new subscription.
 * @returns The subscription and its plain secret, or why it was refused.
 */
export async function createWebhookSubscription(
  context: IRequestContext,
  input: IWebhookSubscriptionAttributes,
): Promise<IResult<ICreatedWebhookSubscription, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const checked = await assertSubscriptionAttributes(context, tenantId, input);
  if (!checked.isOk) return checked;
  const id = createUuidV7();
  const secret = await createEncryptedSecret({ tenantId, subscriptionId: id });
  if (!secret.isOk) return secret;
  const status = input.status ?? "active";
  const subscription = await runFeatureTransaction(context, {
    tenantId,
    feature: "add_webhooks",
    work: async (transaction) => {
      const created = await insertWebhookSubscription(transaction, {
        id,
        url: input.url,
        description: input.description ?? null,
        eventTypes: input.eventTypes,
        status,
        disabledReason: status === "disabled" ? "manual" : null,
        secret: secret.value.encrypted,
      });
      if (!created.isOk) return created;
      await emitEvent(transaction, {
        type: "platform.webhook_subscription.created",
        actor: principalActorOf(context),
        data: { webhookSubscriptionId: created.value.id },
      });
      return created;
    },
  });
  return subscription.isOk
    ? ok({ subscription: subscription.value, secret: secret.value.secret })
    : subscription;
}
