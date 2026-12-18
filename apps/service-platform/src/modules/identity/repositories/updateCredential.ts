import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import type { UpdateCredentialInput } from "../interfaces/UpdateCredentialInput.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Changes a credential of the transaction's tenant and returns it as stored.
 */
export async function updateCredential(
  transaction: TenantTransaction,
  input: UpdateCredentialInput,
): Promise<IResult<ServiceAccountCredential, IRequestError>> {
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
