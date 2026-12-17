import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import type { OwnedServiceAccountsInput } from "../../../interfaces/OwnedServiceAccountsInput.ts";
import { toServiceAccountMembershipUpdate } from "../mappers/toServiceAccountMembershipUpdate.ts";
import { lockActiveServiceAccountsOfOwner } from "../repositories/lockActiveServiceAccountsOfOwner.ts";
import { updateServiceAccountRow } from "../repositories/updateServiceAccountRow.ts";

/**
 * Suspends the active service accounts of a deactivated owner
 * (`settings.serviceAccounts.onOwnerDeactivated: suspend`): ends their
 * tenant membership and emits `platform.service_account.suspended` with the reason
 * `owner_deactivated`. Accounts changed after the deactivation stay, so a
 * repeated run changes nothing.
 */
export async function suspendServiceAccountsOfOwner(
  context: ApplicationContext,
  input: OwnedServiceAccountsInput,
): Promise<void> {
  await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: async (transaction) => {
      for (const serviceAccount of await lockActiveServiceAccountsOfOwner(transaction, input)) {
        const suspended = await updateServiceAccountRow(transaction, {
          serviceAccountId: serviceAccount.id,
          changes: { status: "suspended" },
        });
        await enqueueRelationshipWrite(transaction, {
          updates: [toServiceAccountMembershipUpdate(suspended)],
        });
        await emitEvent(transaction, {
          type: "platform.service_account.suspended",
          actor: input.actor,
          data: { serviceAccountId: serviceAccount.id, reason: "owner_deactivated" },
        });
      }
    },
  });
}
