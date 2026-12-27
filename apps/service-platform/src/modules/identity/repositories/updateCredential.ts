import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import type { IUpdateCredentialArgs } from "../interfaces/IUpdateCredentialArgs.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Changes a credential of the transaction's tenant and returns it as stored.
 *
 * @param transaction - The transaction of the tenant the credential belongs to.
 * @param input - The id of the credential and the columns to change.
 * @returns The updated credential, or `internal` when it does not exist.
 */
export async function updateCredential(
  transaction: ITenantTransaction,
  input: IUpdateCredentialArgs,
): Promise<IResult<IServiceAccountCredential, IRequestError>> {
  const [credential] = await transaction.database
    .update(identityServiceAccountCredential)
    .set(input.changes)
    .where(
      and(
        eq(identityServiceAccountCredential.tenantId, transaction.tenantId),
        eq(identityServiceAccountCredential.id, input.credentialId),
      ),
    )
    .returning();
  if (credential === undefined) return err(internalError(`Credential ${input.credentialId} was not found.`));
  return ok(credential);
}
