import { ok } from "@fundusstack/core";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";
import { DELETED_PRINCIPAL_EVENTS } from "../constants/DELETED_PRINCIPAL_EVENTS.ts";
import { deleteGrantRowsOfSubject } from "../repositories/deleteGrantRowsOfSubject.ts";
import { removeGrant } from "./removeGrant.ts";

/**
 * Outbox consumer that ends the rights a deleted user, team or service
 * account had on folders of the secret store.
 *
 * @param context - The logger and trace of the message.
 * @param event - The event.
 * @returns Nothing, or why the message has to be worked off again.
 */
export const removeGrantsOfDeletedPrincipal: IEventConsumer = async (context, event) => {
  const ended = Object.entries(DELETED_PRINCIPAL_EVENTS).find(([type]) => type === event.type)?.[1];
  const subjectId = ended === undefined ? undefined : eventDataStringOf(event, ended.field);
  if (ended === undefined || subjectId === undefined) return ok(undefined);
  return runTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const subject = { subjectType: ended.subjectType, subjectId };
      for (const grant of await deleteGrantRowsOfSubject(transaction, subject)) {
        await removeGrant(transaction, grant, event.actor);
      }
      return ok(undefined);
    },
  });
};
