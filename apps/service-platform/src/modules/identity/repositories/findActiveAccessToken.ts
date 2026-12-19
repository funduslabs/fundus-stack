import { and, eq, gt, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IActiveAccessToken } from "../interfaces/IActiveAccessToken.ts";
import type { IHash } from "../interfaces/IHash.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";
import { oauthToken } from "../tables/oauthToken.ts";

/**
 * Finds an access token of the transaction's tenant by its hash that is
 * neither expired nor revoked, of a grant that is not revoked, of an
 * application that is not blocked; with its grant.
 *
 * @param transaction - The transaction of the tenant the token was issued in.
 * @param input - The hash of the presented bearer value.
 * @returns The token with its grant, or `undefined` when none is active.
 */
export async function findActiveAccessToken(
  transaction: ITenantTransaction,
  input: IHash,
): Promise<IActiveAccessToken | undefined> {
  const [row] = await transaction.database
    .select({ token: oauthToken, grant: oauthGrant })
    .from(oauthToken)
    .innerJoin(
      oauthGrant,
      and(eq(oauthGrant.tenantId, oauthToken.tenantId), eq(oauthGrant.id, oauthToken.grantId)),
    )
    .innerJoin(
      oauthApplication,
      and(
        eq(oauthApplication.tenantId, oauthGrant.tenantId),
        eq(oauthApplication.id, oauthGrant.applicationId),
      ),
    )
    .where(
      and(
        eq(oauthToken.tenantId, transaction.tenantId),
        eq(oauthToken.tokenHash, input.hash),
        eq(oauthToken.kind, "access"),
        isNull(oauthToken.revokedAt),
        gt(oauthToken.expiresAt, new Date()),
        isNull(oauthGrant.revokedAt),
        eq(oauthApplication.status, "active"),
      ),
    )
    .limit(1);
  return row;
}
