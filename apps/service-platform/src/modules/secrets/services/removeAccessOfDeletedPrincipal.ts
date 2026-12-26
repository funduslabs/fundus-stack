import { ok } from "@fundusstack/platform-sdk/core";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";
import { DELETED_PRINCIPAL_EVENTS } from "../constants/DELETED_PRINCIPAL_EVENTS.ts";
import { removeAccessOfPrincipal } from "./removeAccessOfPrincipal.ts";

/**
 * Outbox consumer that ends the access a deleted user, team or service
 * account had to the secret store.
 *
 * @param context - The logger and trace of the message.
 * @param event - The event.
 * @returns Nothing, or why the message has to be worked off again.
 */
export const removeAccessOfDeletedPrincipal: IEventConsumer = async (context, event) => {
  const ended = Object.entries(DELETED_PRINCIPAL_EVENTS).find(([type]) => type === event.type)?.[1];
  const subjectId = ended === undefined ? undefined : eventDataStringOf(event, ended.field);
  if (ended === undefined || subjectId === undefined) return ok(undefined);
  const { subjectType } = ended;
  return runTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      await removeAccessOfPrincipal(transaction, { subjectType, subjectId, actor: event.actor });
      return ok(undefined);
    },
  });
};
