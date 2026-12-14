import { and, eq, sql } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { SubjectIdInput } from "../interfaces/SubjectIdInput.ts";
import { identityToken } from "../tables/identityToken.ts";

/**
 * Replaces the names a deleted user gave its personal access tokens by
 * the ids of the tokens, which keeps them unique.
 */
export async function pseudonymiseTokenRows(
  transaction: TenantTransaction,
  input: SubjectIdInput,
): Promise<void> {
  await transaction.database
    .update(identityToken)
    .set({ name: sql`${identityToken.id}::text` })
    .where(
      and(eq(identityToken.tenantId, transaction.tenantId), eq(identityToken.subjectId, input.subjectId)),
    );
}
