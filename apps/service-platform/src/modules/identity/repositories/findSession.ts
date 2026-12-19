import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISession } from "../interfaces/ISession.ts";
import type { IFindSessionArgs } from "../interfaces/IFindSessionArgs.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Finds a session by id and locks it until the transaction ends.
 *
 * @param transaction - The transaction of the tenant or operator partition that holds the lock.
 * @param input - The id of the session.
 * @returns The session, revoked or expired ones included, or `undefined` when there is none.
 */
export async function findSession(
  transaction: ITenantTransaction,
  input: IFindSessionArgs,
): Promise<ISession | undefined> {
  const [session] = await transaction.database
    .select()
    .from(identitySession)
    .where(and(eq(identitySession.tenantId, transaction.tenantId), eq(identitySession.id, input.sessionId)))
    .limit(1)
    .for("update");
  return session;
}
