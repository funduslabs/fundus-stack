import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { AuthorizationCode } from "../interfaces/AuthorizationCode.ts";
import type { HashInput } from "../interfaces/HashInput.ts";
import { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * Finds an authorization code of the transaction's tenant by its hash and
 * locks it until the end of the transaction.
 */
export async function lockAuthorizationCode(
  transaction: TenantTransaction,
  input: HashInput,
): Promise<AuthorizationCode | undefined> {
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
