import { and, eq, gt, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIsAccessTokenOpenArgs } from "../interfaces/IIsAccessTokenOpenArgs.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";
import { oauthToken } from "../tables/oauthToken.ts";

/**
 * Whether an access token of the transaction's tenant is neither expired
 * nor revoked at the given time, its grant is not revoked and its
 * application is not blocked: the conditions `findActiveAccessToken`
 * authenticates with.
 *
 * @param transaction - The transaction of the tenant the token was issued in.
 * @param input - The id of the token and the time of the check.
 * @returns Whether the token is still open.
 */
export async function isAccessTokenOpen(
  transaction: ITenantTransaction,
  input: IIsAccessTokenOpenArgs,
): Promise<boolean> {
  const [row] = await transaction.database
    .select({ id: oauthToken.id })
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
        eq(oauthToken.id, input.tokenId),
        eq(oauthToken.kind, "access"),
        isNull(oauthToken.revokedAt),
        gt(oauthToken.expiresAt, input.at),
        isNull(oauthGrant.revokedAt),
        eq(oauthApplication.status, "active"),
      ),
    )
    .limit(1);
  return row !== undefined;
}
