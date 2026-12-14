import { and, eq, lt } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { DeleteExpiredInput } from "../interfaces/DeleteExpiredInput.ts";
import { identitySession } from "../tables/identitySession.ts";

/** Deletes the sessions of the transaction's partition that expired before the given time. */
export async function deleteExpiredSessions(
  transaction: TenantTransaction,
  input: DeleteExpiredInput,
): Promise<void> {
  await transaction.database
    .delete(identitySession)
    .where(
      and(
        eq(identitySession.tenantId, transaction.tenantId),
        lt(identitySession.expiresAt, input.expiredBefore),
      ),
    );
}
