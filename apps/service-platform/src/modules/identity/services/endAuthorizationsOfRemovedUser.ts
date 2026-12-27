import { ok } from "@fundusstack/platform-sdk/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { endAuthorizations } from "./endAuthorizations.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";

/** The events whose user loses its authorisations, and the reason. */
const REMOVALS: Readonly<Record<string, string>> = {
  "platform.user.deactivated": "user_deactivated",
  "platform.user.deleted": "user_deleted",
} as const;

/**
 * Outbox consumer of `platform.user.deactivated` and `platform.user.deleted`: deletes the
 * user's consents and revokes their OAuth grants and tokens, with
 * `platform.authorized_application.revoked` per application. Authentication
 * refuses their tokens already; this makes the end permanent and visible.
 *
 * @param context - The work context the tenant transaction is opened with.
 * @param event - The outbox event; other types are ignored.
 * @returns `ok` once the event is handled or ignored.
 */
export const endAuthorizationsOfRemovedUser: IEventConsumer = async (context, event) => {
  const reason = REMOVALS[event.type];
  const userId = eventDataStringOf(event, "userId");
  if (reason === undefined || userId === undefined) return ok(undefined);
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: (transaction) => endAuthorizations({ transaction, userId, reason, actor: event.actor }),
  });
  return ok(undefined);
};
