import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { CodeConsumptionInput } from "../interfaces/CodeConsumptionInput.ts";
import { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * Marks an authorization code as exchanged.
 */
export async function consumeAuthorizationCode(
  transaction: TenantTransaction,
  input: CodeConsumptionInput,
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
