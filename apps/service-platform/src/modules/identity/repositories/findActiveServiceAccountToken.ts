import { and, eq, gt, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IServiceAccountToken } from "../interfaces/IServiceAccountToken.ts";
import type { IServiceAccountTokenLookup } from "../interfaces/IServiceAccountTokenLookup.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";
import { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * Finds the access token of a bearer value in the transaction's tenant for
 * the receiver, unless it expired or was revoked, or the credential it was
 * issued for was.
 *
 * @param transaction - The transaction of the tenant the token was issued in.
 * @param input - The hash of the bearer value, the receiving service (audience) and the time of the check.
 * @returns The token, or `undefined` when none is active for the receiver.
 */
export async function findActiveServiceAccountToken(
  transaction: ITenantTransaction,
  input: IServiceAccountTokenLookup,
): Promise<IServiceAccountToken | undefined> {
  const [row] = await transaction.database
    .select({ token: identityServiceAccountToken })
    .from(identityServiceAccountToken)
    .innerJoin(
      identityServiceAccountCredential,
      and(
        eq(identityServiceAccountCredential.tenantId, identityServiceAccountToken.tenantId),
        eq(identityServiceAccountCredential.id, identityServiceAccountToken.credentialId),
      ),
    )
    .where(
      and(
        eq(identityServiceAccountToken.tenantId, transaction.tenantId),
        eq(identityServiceAccountToken.tokenHash, input.tokenHash),
        eq(identityServiceAccountToken.audience, input.audience),
        isNull(identityServiceAccountToken.revokedAt),
        gt(identityServiceAccountToken.expiresAt, input.at),
        isNull(identityServiceAccountCredential.revokedAt),
      ),
    )
    .limit(1);
  return row?.token;
}
