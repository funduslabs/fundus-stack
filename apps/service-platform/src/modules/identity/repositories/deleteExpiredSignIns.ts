import { and, eq, lt } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { DeleteExpiredInput } from "../interfaces/DeleteExpiredInput.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/** Deletes the sign-ins of the transaction's partition that expired before the given time. */
export async function deleteExpiredSignIns(
  transaction: TenantTransaction,
  input: DeleteExpiredInput,
): Promise<void> {
  await transaction.database
    .delete(identitySignIn)
    .where(
      and(
        eq(identitySignIn.tenantId, transaction.tenantId),
        lt(identitySignIn.expiresAt, input.expiredBefore),
      ),
    );
}
