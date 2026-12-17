import { and, eq, gt, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { OpenAccessTokenInput } from "../interfaces/OpenAccessTokenInput.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";
import { oauthToken } from "../tables/oauthToken.ts";

/**
 * Whether an access token of the transaction's tenant is neither expired
 * nor revoked at the given time, its grant is not revoked and its
 * application is not blocked: the conditions `findActiveAccessToken`
 * authenticates with.
 */
export async function isAccessTokenOpen(
  transaction: TenantTransaction,
  input: OpenAccessTokenInput,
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
