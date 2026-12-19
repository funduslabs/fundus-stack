import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAuthorizationCode } from "../interfaces/IAuthorizationCode.ts";
import type { IHash } from "../interfaces/IHash.ts";
import { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * Finds an authorization code of the transaction's tenant by its hash and
 * locks it until the end of the transaction.
 */
export async function lockAuthorizationCode(
  transaction: ITenantTransaction,
  input: IHash,
): Promise<IAuthorizationCode | undefined> {
  const [code] = await transaction.database
    .select()
    .from(oauthAuthorizationCode)
    .where(
      and(
        eq(oauthAuthorizationCode.tenantId, transaction.tenantId),
        eq(oauthAuthorizationCode.codeHash, input.hash),
      ),
    )
    .for("update")
    .limit(1);
  return code;
}
