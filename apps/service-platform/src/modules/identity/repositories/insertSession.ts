import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { INewSession } from "../interfaces/INewSession.ts";
import type { ISession } from "../interfaces/ISession.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Inserts a session into the transaction's tenant or operator partition.
 *
 * @param transaction - The transaction of the tenant or operator partition the user signs in to.
 * @param input - The columns of the new session except its tenant.
 * @returns The inserted session, or `internal` when no row came back.
 */
export async function insertSession(
  transaction: ITenantTransaction,
  input: INewSession,
): Promise<IResult<ISession, IRequestError>> {
  const [session] = await transaction.database
    .insert(identitySession)
    .values({ ...input, tenantId: transaction.tenantId })
    .returning();
  if (session === undefined) return err(internalError("The session was not inserted."));
  return ok(session);
}
