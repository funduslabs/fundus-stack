import { notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { loadManageableServiceAccount } from "../../directory/index.ts";
import type { RevokeCredentialInput } from "../interfaces/RevokeCredentialInput.ts";
import { lockOpenCredential } from "../repositories/lockOpenCredential.ts";
import { endServiceAccountCredentials } from "./endServiceAccountCredentials.ts";

/**
 * Revokes one credential of a service account at once, with the access
 * tokens it got, and emits `platform.service_account_credential.revoked`
 * (reason `revoked`). Needs `platform.manage_service_accounts` (`403`). An
 * unknown account, and a credential of another account or one already
 * revoked, are `404`.
 */
export async function revokeServiceAccountCredential(
  context: RequestContext,
  input: RevokeCredentialInput,
): Promise<void> {
  await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: async (transaction) => {
      const serviceAccount = await loadManageableServiceAccount(context, {
        transaction,
        serviceAccountId: input.serviceAccountId,
      });
      if (serviceAccount === undefined) throw notFoundError("The credential");
      const credential = await lockOpenCredential(transaction, input);
      if (credential === undefined) throw notFoundError("The credential");
      await endServiceAccountCredentials({
        transaction,
        credentials: [credential],
        actor: principalActorOf(context),
        reason: "revoked",
      });
    },
  });
}
