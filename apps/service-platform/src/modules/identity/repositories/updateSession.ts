import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { ISession } from "../interfaces/ISession.ts";
import type { IUpdateSessionArgs } from "../interfaces/IUpdateSessionArgs.ts";
import { forgetKnownBrowser } from "./forgetKnownBrowser.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Changes a session and returns it as stored. Revoking it (`revokedAt`)
 * records its token in the transaction, for the gateway to forget, and
 * forgets the browser that signed in with it (`forgetKnownBrowser`).
 *
 * @param transaction - The transaction of the tenant or operator partition the session belongs to.
 * @param input - The id of the session and the columns to change.
 * @returns The updated session, or `internal` when it does not exist.
 */
export async function updateSession(
  transaction: ITenantTransaction,
  input: IUpdateSessionArgs,
): Promise<IResult<ISession, IRequestError>> {
  const [session] = await transaction.database
    .update(identitySession)
    .set(input.changes)
    .where(and(eq(identitySession.tenantId, transaction.tenantId), eq(identitySession.id, input.sessionId)))
    .returning();
  if (session === undefined)
    return err(internalError(`Session ${input.sessionId} was not found for the update.`));
  if (input.changes.revokedAt instanceof Date) {
    transaction.recordRevokedCredentials([session.tokenHash]);
    await forgetKnownBrowser(transaction, { sessionId: session.id });
  }
  return ok(session);
}
