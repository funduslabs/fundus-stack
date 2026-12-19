import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUpdateTokenRowArgs } from "../interfaces/IUpdateTokenRowArgs.ts";
import { oauthToken } from "../tables/oauthToken.ts";

/**
 * Marks a token as rotated or revoked.
 *
 * @param transaction - The transaction of the tenant the token belongs to.
 * @param input - The id of the token and the rotation or revocation columns to set.
 */
export async function updateTokenRow(
  transaction: ITenantTransaction,
  input: IUpdateTokenRowArgs,
): Promise<void> {
  await transaction.database
    .update(oauthToken)
    .set(input.changes)
    .where(and(eq(oauthToken.tenantId, transaction.tenantId), eq(oauthToken.id, input.tokenId)));
}
