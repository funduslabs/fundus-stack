import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { INewSession } from "../interfaces/INewSession.ts";
import type { ISession } from "../interfaces/ISession.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Inserts a session into the transaction's tenant or operator partition.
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
