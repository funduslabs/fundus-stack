import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IConsumeAuthorizationCodeArgs } from "../interfaces/IConsumeAuthorizationCodeArgs.ts";
import { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * Marks an authorization code as exchanged.
 *
 * @param transaction - The transaction of the tenant that issued the code.
 * @param input - The id of the code and the time of the exchange.
 */
export async function consumeAuthorizationCode(
  transaction: ITenantTransaction,
  input: IConsumeAuthorizationCodeArgs,
): Promise<void> {
  await transaction.database
    .update(oauthAuthorizationCode)
    .set({ consumedAt: input.at })
    .where(
      and(
        eq(oauthAuthorizationCode.tenantId, transaction.tenantId),
        eq(oauthAuthorizationCode.id, input.codeId),
      ),
    );
}
