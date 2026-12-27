import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server-sdk/http";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IUpdateWebhookSubscriptionArgs } from "../interfaces/IUpdateWebhookSubscriptionArgs.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { updateWebhookSubscriptionRow } from "../repositories/updateWebhookSubscriptionRow.ts";
import { assertSubscriptionAttributes } from "./assertSubscriptionAttributes.ts";
import { lockCurrentSubscription } from "./lockCurrentSubscription.ts";
import { subscriptionChangesOf } from "./subscriptionChangesOf.ts";

/**
 * Changes, disables or enables a subscription. Emits
 * `platform.webhook_subscription.updated` with the changed attributes, and
 * `platform.webhook_subscription.disabled` (reason `manual`) when it is disabled;
 * nothing when nothing changed. Needs
 * `platform.manage_webhooks` (`403`); a missing subscription is `404`; an unusable URL or event type `422`; a
 * stale `If-Match` `412`.
 *
 * @param context - The request.
 * @param input - The subscription, the update document and `If-Match`.
 * @returns The subscription as stored, or why the change was refused.
 */
export async function updateWebhookSubscription(
  context: IRequestContext,
  input: IUpdateWebhookSubscriptionArgs,
): Promise<IResult<IWebhookSubscription, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const { id, attributes } = input.document.data;
  const document = checkDocumentId({ documentId: id, resourceId: input.subscriptionId });
  if (!document.isOk) return document;
  const checked = await assertSubscriptionAttributes(context, tenant.value.id, attributes);
  if (!checked.isOk) return checked;
  return runFeatureTransaction(context, {
    tenantId: tenant.value.id,
    feature: "add_webhooks",
    work: (transaction) => changeSubscription(context, transaction, input),
  });
}

/** Locks, compares and changes the subscription and emits the events of the change. */
async function changeSubscription(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IUpdateWebhookSubscriptionArgs,
): Promise<IResult<IWebhookSubscription, IRequestError>> {
  const current = await lockCurrentSubscription(context, transaction, input);
  if (!current.isOk) return current;
  const plan = subscriptionChangesOf(current.value, input.document.data.attributes);
  if (plan.changed.length === 0) return current;
  const subscriptionId = current.value.id;
  const updated = await updateWebhookSubscriptionRow(transaction, { subscriptionId, changes: plan.changes });
  if (!updated.isOk) return updated;
  const actor = principalActorOf(context);
  await emitEvent(transaction, {
    type: "platform.webhook_subscription.updated",
    actor,
    data: { webhookSubscriptionId: subscriptionId, changed: plan.changed },
  });
  if (current.value.status === "active" && updated.value.status === "disabled") {
    await emitEvent(transaction, {
      type: "platform.webhook_subscription.disabled",
      actor,
      data: { webhookSubscriptionId: subscriptionId, reason: "manual" },
    });
  }
  return ok(updated.value);
}
