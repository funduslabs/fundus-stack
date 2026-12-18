import { toHttpError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import type { RevokeCredentialInput } from "../interfaces/RevokeCredentialInput.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import { findOpenCredential } from "../repositories/findOpenCredential.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one credential of a service account that is not revoked. Needs
 * `platform.manage_service_accounts` (`403`); an unknown account, and a
 * credential of another account or one revoked, are `404`.
 */
export async function readServiceAccountCredential(
  context: RequestContext,
  input: RevokeCredentialInput,
): Promise<ServiceAccountCredential> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_service_accounts" }));
  return withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: async (transaction) => {
      const account = await findServiceAccountById(transaction, { serviceAccountId: input.serviceAccountId });
      if (account === undefined) throw toHttpError(notFoundError("The service account"));
      const credential = await findOpenCredential(transaction, input);
      if (credential === undefined) throw toHttpError(notFoundError("The credential"));
      return credential;
    },
  });
}
