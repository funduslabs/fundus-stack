import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { permissionMissingError } from "../../../shared/authorization/permissionMissingError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DeleteWebhookSubscriptionInput } from "../interfaces/DeleteWebhookSubscriptionInput.ts";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { deleteWebhookSubscriptionRow } from "../repositories/deleteWebhookSubscriptionRow.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";

/**
 * Deletes a subscription with its delivery log and emits
 * `platform.webhook_subscription.deleted`. Needs
 * `platform.manage_webhooks` (`403`); a missing subscription is `404`, a stale `If-Match` `412`.
 */
export async function deleteWebhookSubscription(
  context: RequestContext,
  input: DeleteWebhookSubscriptionInput,
): Promise<void> {
  const tenantId = requestTenantOf(context).id;
  if (!(await canManageWebhooks(context))) throw permissionMissingError();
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
        type: "platform.webhook_subscription.deleted",
        actor: principalActorOf(context),
        data: { webhookSubscriptionId: current.id },
      });
      return true;
    },
  });
  if (!deleted) throw notFoundError("The webhook subscription");
}
