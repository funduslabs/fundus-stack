import { assertIfMatch } from "../../../http/jsonApi/assertIfMatch.ts";
import { computeEtag } from "../../../http/jsonApi/computeEtag.ts";
import { notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DeleteWebhookSubscriptionInput } from "../interfaces/DeleteWebhookSubscriptionInput.ts";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { deleteWebhookSubscriptionRow } from "../repositories/deleteWebhookSubscriptionRow.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";

/**
 * Deletes a subscription with its delivery log and emits
 * `webhook_subscription.deleted`. Without `platform.manage_webhooks` or
 * for a missing subscription `404`; a stale `If-Match` `412`.
 */
export async function deleteWebhookSubscription(
  context: RequestContext,
  input: DeleteWebhookSubscriptionInput,
): Promise<void> {
  const tenantId = requestTenantOf(context).id;
  if (!(await canManageWebhooks(context))) throw notFoundError("The webhook subscription");
  const deleted = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await lockWebhookSubscription(transaction, input);
      if (current === undefined) return false;
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toWebhookSubscriptionResource(context, current)),
      });
      await deleteWebhookSubscriptionRow(transaction, input);
      await emitEvent(transaction, {
        type: "webhook_subscription.deleted",
        actor: principalActorOf(context),
        data: { webhookSubscriptionId: current.id },
      });
      return true;
    },
  });
  if (!deleted) throw notFoundError("The webhook subscription");
}
