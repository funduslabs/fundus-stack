import { ok } from "@fundusstack/platform-sdk/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { isTenantSuspendedEvent } from "../../../services/isTenantSuspendedEvent.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { endAuthorizations } from "./endAuthorizations.ts";

/**
 * Outbox consumer of the suspension of a tenant: deletes every consent of
 * the tenant and revokes its OAuth grants and their tokens, with
 * `platform.authorized_application.revoked` per user and application. After
 * the reactivation the users consent again.
 *
 * @param context - The work context the tenant transaction is opened with.
 * @param event - The outbox event; other types are ignored.
 * @returns `ok` once the event is handled or ignored.
 */
export const endAuthorizationsOfSuspendedTenant: IEventConsumer = async (context, event) => {
  if (!isTenantSuspendedEvent(event)) return ok(undefined);
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: (transaction) => endAuthorizations({ transaction, reason: "tenant_suspended", actor: event.actor }),
  });
  return ok(undefined);
};
