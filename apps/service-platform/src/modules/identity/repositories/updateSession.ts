import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Session } from "../interfaces/Session.ts";
import type { UpdateSessionInput } from "../interfaces/UpdateSessionInput.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Changes a session and returns it as stored. Revoking it (`revokedAt`)
 * records its token in the transaction, for the gateway to forget.
 */
export async function updateSession(
  transaction: TenantTransaction,
  input: UpdateSessionInput,
): Promise<Session> {
  const [session] = await transaction.database
    .update(identitySession)
    .set(input.changes)
    .where(and(eq(identitySession.tenantId, transaction.tenantId), eq(identitySession.id, input.sessionId)))
    .returning();
  if (session === undefined) throw new Error(`Session ${input.sessionId} was not found for the update.`);
  if (input.changes.revokedAt instanceof Date) transaction.revokedCredentialHashes.push(session.tokenHash);
  return session;
}
