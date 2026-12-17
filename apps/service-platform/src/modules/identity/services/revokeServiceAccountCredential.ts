import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { loadManageableServiceAccount } from "../../../services/loadManageableServiceAccount.ts";
import type { RevokeCredentialInput } from "../interfaces/RevokeCredentialInput.ts";
import { lockOpenCredential } from "../repositories/lockOpenCredential.ts";
import { endServiceAccountCredentials } from "./endServiceAccountCredentials.ts";

import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import type { IfMatchCondition } from "../../../shared/interfaces/IfMatchCondition.ts";
import { toCredentialResource } from "../mappers/toCredentialResource.ts";
/**
 * Revokes one credential of a service account at once, with the access
 * tokens it got, and emits `platform.service_account_credential.revoked`
 * (reason `revoked`). Needs `platform.manage_service_accounts` (`403`). An
 * unknown account, and a credential of another account or one already
 * revoked, are `404`. `If-Match` is not required; when sent, a mismatch is
 * `412` (policy 08 § 8.10 (4)).
 */
export async function revokeServiceAccountCredential(
  context: RequestContext,
  input: RevokeCredentialInput & IfMatchCondition,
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
      if (input.ifMatch !== undefined) {
        assertIfMatch({
          ifMatch: input.ifMatch,
          currentEtag: computeEtag(toCredentialResource(context, credential)),
        });
      }
      await endServiceAccountCredentials({
        transaction,
        credentials: [credential],
        actor: principalActorOf(context),
        reason: "revoked",
      });
    },
  });
}
