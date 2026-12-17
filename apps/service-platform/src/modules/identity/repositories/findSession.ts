import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Session } from "../interfaces/Session.ts";
import type { SessionIdInput } from "../interfaces/SessionIdInput.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Finds a session by id and locks it until the transaction ends.
 */
export async function findSession(
  transaction: TenantTransaction,
  input: SessionIdInput,
): Promise<Session | undefined> {
  const [session] = await transaction.database
    .select()
    .from(identitySession)
    .where(and(eq(identitySession.tenantId, transaction.tenantId), eq(identitySession.id, input.sessionId)))
    .limit(1)
    .for("update");
  return session;
}
