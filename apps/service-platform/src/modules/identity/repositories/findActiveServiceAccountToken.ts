import { and, eq, gt, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccountToken } from "../interfaces/ServiceAccountToken.ts";
import type { ServiceAccountTokenLookup } from "../interfaces/ServiceAccountTokenLookup.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";
import { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * Finds the access token of a bearer value in the transaction's tenant for
 * the receiver, unless it expired or was revoked, or the credential it was
 * issued for was.
 */
export async function findActiveServiceAccountToken(
  transaction: TenantTransaction,
  input: ServiceAccountTokenLookup,
): Promise<ServiceAccountToken | undefined> {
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
