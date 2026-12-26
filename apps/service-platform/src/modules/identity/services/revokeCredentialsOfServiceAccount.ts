import { ok } from "@fundusstack/platform-sdk/core";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { lockOpenCredentialsOfServiceAccount } from "../repositories/lockOpenCredentialsOfServiceAccount.ts";
import { endServiceAccountCredentials } from "./endServiceAccountCredentials.ts";
import { eventCutoffOf } from "../../../repositories/eventCutoffOf.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";

/** The events that end the credentials of a service account, and why. */
const REASONS: Readonly<Record<string, string>> = {
  "platform.service_account.suspended": "service_account_suspended",
  "platform.service_account.deleted": "service_account_deleted",
} as const;

/**
 * Outbox consumer of `platform.service_account.suspended` and
 * `platform.service_account.deleted`: revokes every secret and public key
 * the service account had at that moment, with the access tokens they got,
 * and emits `platform.service_account_credential.revoked` for each.
 * Authentication refuses them already while the account is suspended,
 * expired or gone; this makes the end permanent, so a reactivated account
 * needs new credentials. Credentials created later stay.
 *
 * @param context - The work context the tenant transaction is opened with.
 * @param event - The outbox event; other types are ignored.
 * @returns `ok` once the event is handled or ignored, or the error of the transaction.
 */
export const revokeCredentialsOfServiceAccount: IEventConsumer = async (context, event) => {
  const reason = REASONS[event.type];
  const serviceAccountId = eventDataStringOf(event, "serviceAccountId");
  if (reason === undefined || serviceAccountId === undefined) return ok(undefined);
  return runTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const credentials = await lockOpenCredentialsOfServiceAccount(transaction, {
        serviceAccountId,
        createdUntil: eventCutoffOf(event),
      });
      return endServiceAccountCredentials({ transaction, credentials, actor: event.actor, reason });
    },
  });
};
