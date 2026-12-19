import { ok } from "@fundusstack/core";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { isTenantSuspendedEvent } from "../../../services/isTenantSuspendedEvent.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { lockOpenCredentialsOfTenant } from "../repositories/lockOpenCredentialsOfTenant.ts";
import { endServiceAccountCredentials } from "./endServiceAccountCredentials.ts";
import { eventCutoffOf } from "../../../repositories/eventCutoffOf.ts";

/**
 * Outbox consumer of the suspension of a tenant: revokes every credential of
 * its service accounts the tenant had at that moment, with their access
 * tokens, and emits `platform.service_account_credential.revoked` (reason
 * `tenant_suspended`) for each. Credentials created later stay.
 */
export const revokeCredentialsOfSuspendedTenant: IEventConsumer = async (context, event) => {
  if (!isTenantSuspendedEvent(event)) return ok(undefined);
  return runTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const credentials = await lockOpenCredentialsOfTenant(transaction, {
        createdUntil: eventCutoffOf(event),
      });
      return endServiceAccountCredentials({
        transaction,
        credentials,
        actor: event.actor,
        reason: "tenant_suspended",
      });
    },
  });
};
