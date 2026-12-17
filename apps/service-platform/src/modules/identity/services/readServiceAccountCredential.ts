import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import type { RevokeCredentialInput } from "../interfaces/RevokeCredentialInput.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import { findOpenCredential } from "../repositories/findOpenCredential.ts";

/**
 * Reads one credential of a service account that is not revoked. Needs
 * `platform.manage_service_accounts` (`403`); an unknown account, and a
 * credential of another account or one revoked, are `404`.
 */
export async function readServiceAccountCredential(
  context: RequestContext,
  input: RevokeCredentialInput,
): Promise<ServiceAccountCredential> {
  await assertTenantPermission(context, { permission: "platform.manage_service_accounts" });
  return withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: async (transaction) => {
      const account = await findServiceAccountById(transaction, { serviceAccountId: input.serviceAccountId });
      if (account === undefined) throw notFoundError("The service account");
      const credential = await findOpenCredential(transaction, input);
      if (credential === undefined) throw notFoundError("The credential");
      return credential;
    },
  });
}
