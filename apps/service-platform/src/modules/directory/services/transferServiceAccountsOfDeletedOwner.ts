import { ok } from "@fundusstack/platform-sdk/core";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";
import { transferServiceAccountsOfOwner } from "../repositories/transferServiceAccountsOfOwner.ts";
import { successorOwnerOf } from "./successorOwnerOf.ts";

/**
 * Outbox consumer of `platform.user.deleted`: the service accounts the user
 * owned are not deleted or suspended, they pass to the longest-standing
 * active owner of the tenant (`successorOwnerOf`) and keep their status,
 * whatever `settings.serviceAccounts.onOwnerDeactivated` says. Each emits
 * `platform.service_account.updated` with `changed: ["owner"]`. A failure
 * fails the message, which is retried.
 *
 * @param context - The logger and span of the event's handling.
 * @param event - The outbox message; other event types are ignored.
 * @returns `ok` when there was nothing to do or the accounts passed on, else why it failed.
 */
export const transferServiceAccountsOfDeletedOwner: IEventConsumer = (context, event) => {
  if (event.type !== "platform.user.deleted") return Promise.resolve(ok(undefined));
  const userId = eventDataStringOf(event, "userId");
  if (userId === undefined) return Promise.resolve(ok(undefined));
  return runTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const successor = await successorOwnerOf(transaction, userId);
      if (!successor.isOk || successor.value === undefined) return successor.isOk ? ok(undefined) : successor;
      const transferred = await transferServiceAccountsOfOwner(transaction, {
        fromOwnerId: userId,
        toOwnerId: successor.value,
      });
      for (const serviceAccountId of transferred) {
        await emitEvent(transaction, {
          type: "platform.service_account.updated",
          actor: event.actor,
          data: { serviceAccountId, changed: ["owner"] },
        });
      }
      return ok(undefined);
    },
  });
};
