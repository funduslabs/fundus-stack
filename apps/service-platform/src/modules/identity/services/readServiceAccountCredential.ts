import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import type { RevokeCredentialInput } from "../interfaces/RevokeCredentialInput.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import { findOpenCredential } from "../repositories/findOpenCredential.ts";

/**
 * Reads one credential of a service account that is not revoked. Needs
 * `platform.manage_service_accounts` (`403`); an unknown account, and a
 * credential of another account or one revoked, are `404`.
 *
 * @param context - The context of the request.
 * @param input - The service account and the credential.
 * @returns The credential, or why it cannot be read.
 */
export async function readServiceAccountCredential(
  context: RequestContext,
  input: RevokeCredentialInput,
): Promise<IResult<ServiceAccountCredential, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_service_accounts" });
  if (!permitted.isOk) return permitted;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const account = await findServiceAccountById(transaction, { serviceAccountId: input.serviceAccountId });
      if (account === undefined) return err(notFoundError("The service account"));
      const credential = await findOpenCredential(transaction, input);
      if (credential === undefined) return err(notFoundError("The credential"));
      return ok(credential);
    },
  });
}
