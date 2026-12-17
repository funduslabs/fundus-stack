import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { AuthorizationCode } from "../interfaces/AuthorizationCode.ts";
import type { NewAuthorizationCode } from "../interfaces/NewAuthorizationCode.ts";
import { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * Inserts an authorization code (its hash) into the transaction's tenant.
 */
export async function insertAuthorizationCode(
  transaction: TenantTransaction,
  input: NewAuthorizationCode,
): Promise<AuthorizationCode> {
  const [code] = await transaction.database
    .insert(oauthAuthorizationCode)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (code === undefined) throw new Error("The authorization code was not inserted.");
  return code;
}
