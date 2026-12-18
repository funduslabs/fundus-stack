import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import type { OwnedServiceAccountsInput } from "../../../interfaces/OwnedServiceAccountsInput.ts";
import { toServiceAccountMembershipUpdate } from "./toServiceAccountMembershipUpdate.ts";
import { lockActiveServiceAccountsOfOwner } from "../repositories/lockActiveServiceAccountsOfOwner.ts";
import { updateServiceAccountRow } from "../repositories/updateServiceAccountRow.ts";

/**
 * Suspends the active service accounts of a deactivated owner
 * (`settings.serviceAccounts.onOwnerDeactivated: suspend`): ends their
 * tenant membership and emits `platform.service_account.suspended` with the reason
 * `owner_deactivated`. Accounts changed after the deactivation stay, so a
 * repeated run changes nothing.
 *
 * @param context - The context of the application.
 * @param input - The tenant, the owner, the actor and the time of the deactivation.
 * @returns Nothing, or the `500` of a failed update, which rolls back every suspension.
 */
export function suspendServiceAccountsOfOwner(
  context: ApplicationContext,
  input: OwnedServiceAccountsInput,
): Promise<IResult<void, RequestError>> {
  return runTenantTransaction(context, {
    tenantId: input.tenantId,
    work: async (transaction) => {
      for (const serviceAccount of await lockActiveServiceAccountsOfOwner(transaction, input)) {
        const suspended = await updateServiceAccountRow(transaction, {
          serviceAccountId: serviceAccount.id,
          changes: { status: "suspended" },
        });
        if (!suspended.isOk) return suspended;
        await enqueueRelationshipWrite(transaction, {
          updates: [toServiceAccountMembershipUpdate(suspended.value)],
        });
        await emitEvent(transaction, {
          type: "platform.service_account.suspended",
          actor: input.actor,
          data: { serviceAccountId: serviceAccount.id, reason: "owner_deactivated" },
        });
      }
      return ok(undefined);
    },
  });
}
