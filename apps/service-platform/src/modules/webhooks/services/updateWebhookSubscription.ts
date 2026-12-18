import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { SubscriptionChange } from "../interfaces/SubscriptionChange.ts";
import type { UpdateWebhookSubscriptionInput } from "../interfaces/UpdateWebhookSubscriptionInput.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { updateWebhookSubscriptionRow } from "../repositories/updateWebhookSubscriptionRow.ts";
import { assertEnabledEventTypes } from "./assertEnabledEventTypes.ts";
import { assertWebhookTarget } from "./assertWebhookTarget.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";
import { subscriptionChangesOf } from "./subscriptionChangesOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Changes, disables or enables a subscription. Emits
 * `platform.webhook_subscription.updated` with the changed attributes, and
 * `platform.webhook_subscription.disabled` (reason `manual`) when it is disabled;
 * nothing when nothing changed. Needs
 * `platform.manage_webhooks` (`403`); a missing subscription is `404`; an unusable URL or event type `422`; a
 * stale `If-Match` `412`.
 */
export async function updateWebhookSubscription(
  context: RequestContext,
  input: UpdateWebhookSubscriptionInput,
): Promise<WebhookSubscription> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const { attributes } = input.document.data;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.subscriptionId });
  if (!(await canManageWebhooks(context))) throw toHttpError(permissionMissingError());
  assertWebhookTarget(context, attributes);
  await assertEnabledEventTypes(context, { tenantId, eventTypes: attributes.eventTypes });
  const change = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<SubscriptionChange> => {
      const current = await lockWebhookSubscription(transaction, input);
      if (current === undefined) return { kind: "not_found" };
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toWebhookSubscriptionResource(context, current)),
      });
      const plan = subscriptionChangesOf(current, attributes);
      if (plan.changed.length === 0) return { kind: "done", subscription: current };
      const subscription = await updateWebhookSubscriptionRow(transaction, {
        subscriptionId: current.id,
        changes: plan.changes,
      });
      const actor = principalActorOf(context);
      await emitEvent(transaction, {
        type: "platform.webhook_subscription.updated",
        actor,
        data: { webhookSubscriptionId: current.id, changed: plan.changed },
      });
      if (current.status === "active" && subscription.status === "disabled") {
        await emitEvent(transaction, {
          type: "platform.webhook_subscription.disabled",
          actor,
          data: { webhookSubscriptionId: current.id, reason: "manual" },
        });
      }
      return { kind: "done", subscription };
    },
  });
  if (change.kind === "not_found") throw toHttpError(notFoundError("The webhook subscription"));
  return change.subscription;
}
