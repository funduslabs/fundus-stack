import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import { isTenantSuspendedEvent } from "../../../shared/isTenantSuspendedEvent.ts";
import type { EventConsumer } from "../../../shared/outbox/interfaces/EventConsumer.ts";
import { lockOpenCredentialsOfTenant } from "../repositories/lockOpenCredentialsOfTenant.ts";
import { endServiceAccountCredentials } from "./endServiceAccountCredentials.ts";

/**
 * Outbox consumer of the suspension of a tenant: revokes every credential of
 * its service accounts the tenant had at that moment, with their access
 * tokens, and emits `platform.service_account_credential.revoked` (reason
 * `tenant_suspended`) for each. Credentials created later stay.
 */
export const revokeCredentialsOfSuspendedTenant: EventConsumer = async (context, event) => {
  if (!isTenantSuspendedEvent(event)) return;
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const credentials = await lockOpenCredentialsOfTenant(transaction, {
        createdUntil: new Date(event.occurredAt),
      });
      await endServiceAccountCredentials({
        transaction,
        credentials,
        actor: event.actor,
        reason: "tenant_suspended",
      });
    },
  });
};
