import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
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
): Promise<IResult<Session, IRequestError>> {
  const [session] = await transaction.database
    .update(identitySession)
    .set(input.changes)
    .where(and(eq(identitySession.tenantId, transaction.tenantId), eq(identitySession.id, input.sessionId)))
    .returning();
  if (session === undefined)
    return err(internalError(`Session ${input.sessionId} was not found for the update.`));
  if (input.changes.revokedAt instanceof Date) transaction.revokedCredentialHashes.push(session.tokenHash);
  return ok(session);
}
