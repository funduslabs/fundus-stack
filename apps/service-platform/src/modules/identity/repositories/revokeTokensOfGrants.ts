import { and, eq, inArray, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRevokeTokensOfGrantsArgs } from "../interfaces/IRevokeTokensOfGrantsArgs.ts";
import { oauthToken } from "../tables/oauthToken.ts";

/**
 * Revokes every open access and refresh token of the grants.
 */
export async function revokeTokensOfGrants(
  transaction: ITenantTransaction,
  input: IRevokeTokensOfGrantsArgs,
): Promise<void> {
  if (input.grantIds.length === 0) return;
  await transaction.database
    .update(oauthToken)
    .set({ revokedAt: input.at })
    .where(
      and(
        eq(oauthToken.tenantId, transaction.tenantId),
        inArray(oauthToken.grantId, [...input.grantIds]),
        isNull(oauthToken.revokedAt),
      ),
    );
}
