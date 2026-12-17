import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { NewSession } from "../interfaces/NewSession.ts";
import type { Session } from "../interfaces/Session.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Inserts a session into the transaction's tenant or operator partition.
 */
export async function insertSession(transaction: TenantTransaction, input: NewSession): Promise<Session> {
  const [session] = await transaction.database
    .insert(identitySession)
    .values({ ...input, tenantId: transaction.tenantId })
    .returning();
  if (session === undefined) throw new Error("The session was not inserted.");
  return session;
}
