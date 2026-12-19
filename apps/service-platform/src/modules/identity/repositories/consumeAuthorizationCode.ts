import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IConsumeAuthorizationCodeArgs } from "../interfaces/IConsumeAuthorizationCodeArgs.ts";
import { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * Marks an authorization code as exchanged.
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
