import { err, type IResult } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IIfMatchCondition } from "../../../interfaces/IIfMatchCondition.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { loadManageableServiceAccount } from "../../../services/loadManageableServiceAccount.ts";
import type { IRevokeCredential } from "../interfaces/IRevokeCredential.ts";
import { lockOpenCredential } from "../repositories/lockOpenCredential.ts";
import { endServiceAccountCredentials } from "./endServiceAccountCredentials.ts";
import { toCredentialResource } from "./toCredentialResource.ts";

/**
 * Revokes one credential of a service account at once, with the access
 * tokens it got, and emits `platform.service_account_credential.revoked`
 * (reason `revoked`). Needs `platform.manage_service_accounts` (`403`). An
 * unknown account, and a credential of another account or one already
 * revoked, are `404`. `If-Match` is not required; when sent, a mismatch is
 * `412` (policy 08 § 8.10 (4)).
 *
 * @param context - The context of the request.
 * @param input - The service account, the credential and `If-Match`.
 * @returns Nothing, or why the credential was not revoked.
 */
export async function deleteServiceAccountCredential(
  context: IRequestContext,
  input: IRevokeCredential & IIfMatchCondition,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const { serviceAccountId } = input;
      const serviceAccount = await loadManageableServiceAccount(context, { transaction, serviceAccountId });
      if (!serviceAccount.isOk) return serviceAccount;
      if (serviceAccount.value === undefined) return err(notFoundError("The credential"));
      const credential = await lockOpenCredential(transaction, input);
      if (credential === undefined) return err(notFoundError("The credential"));
      const currentEtag = computeEtag(toCredentialResource(context, credential));
      const ifMatch =
        input.ifMatch === undefined ? undefined : checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (ifMatch?.isOk === false) return ifMatch;
      return endServiceAccountCredentials({
        transaction,
        credentials: [credential],
        actor: principalActorOf(context),
        reason: "revoked",
      });
    },
  });
}
