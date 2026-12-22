import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubjectKey } from "../interfaces/ISubjectKey.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * Forgets that an erased principal changed secrets of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The principal; a team changes no secret.
 */
export async function clearSecretEditor(transaction: ITenantTransaction, input: ISubjectKey): Promise<void> {
  const { subjectType, subjectId } = input;
  if (subjectType === "team") return;
  await transaction.database
    .update(secretsSecret)
    .set({ updatedByType: null, updatedById: null })
    .where(
      and(
        eq(secretsSecret.tenantId, transaction.tenantId),
        eq(secretsSecret.updatedByType, subjectType),
        eq(secretsSecret.updatedById, subjectId),
      ),
    );
}
