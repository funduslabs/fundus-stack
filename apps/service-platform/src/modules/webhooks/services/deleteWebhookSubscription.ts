import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeleteWebhookSubscriptionInput } from "../interfaces/DeleteWebhookSubscriptionInput.ts";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { deleteWebhookSubscriptionRow } from "../repositories/deleteWebhookSubscriptionRow.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Deletes a subscription with its delivery log and emits
 * `platform.webhook_subscription.deleted`. Needs
 * `platform.manage_webhooks` (`403`); a missing subscription is `404`, a stale `If-Match` `412`.
 */
export async function deleteWebhookSubscription(
  context: RequestContext,
  input: DeleteWebhookSubscriptionInput,
): Promise<void> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  if (!(await canManageWebhooks(context))) throw toHttpError(permissionMissingError());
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
  if (!deleted) throw toHttpError(notFoundError("The webhook subscription"));
}
