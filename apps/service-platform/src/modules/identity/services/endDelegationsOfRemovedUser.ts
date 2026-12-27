import { ok } from "@fundusstack/platform-sdk/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { deleteDelegationRows } from "../repositories/deleteDelegationRows.ts";
import { endDelegation } from "./endDelegation.ts";
import { eventCutoffOf } from "../../../repositories/eventCutoffOf.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";

/** The events whose user's delegations end, and the `reason` of their `platform.delegation.revoked`. */
const REASONS: Readonly<Record<string, string>> = {
  "platform.user.deactivated": "user_deactivated",
  "platform.user.deleted": "user_deleted",
} as const;

/**
 * Outbox consumer of `platform.user.deactivated` and `platform.user.deleted`:
 * ends every delegation the user had made by then, with
 * `platform.delegation.revoked` for each. The jwt-bearer grant refuses the
 * user already, because a delegation needs the user to be a member of the
 * tenant; this makes the end permanent, so a reactivated user delegates anew.
 *
 * @param context - The work context the tenant transaction is opened with.
 * @param event - The outbox event; other types are ignored.
 * @returns `ok` once the event is handled or ignored.
 */
export const endDelegationsOfRemovedUser: IEventConsumer = async (context, event) => {
  const reason = REASONS[event.type];
  if (reason === undefined) return ok(undefined);
  const userId = eventDataStringOf(event, "userId");
  if (userId === undefined) return ok(undefined);
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const ended = await deleteDelegationRows(transaction, {
        userId,
        createdUntil: eventCutoffOf(event),
      });
      for (const delegation of ended) {
        await endDelegation(transaction, { delegation, reason, actor: event.actor });
      }
    },
  });
  return ok(undefined);
};
