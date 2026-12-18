import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { NewSession } from "../interfaces/NewSession.ts";
import type { Session } from "../interfaces/Session.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Inserts a session into the transaction's tenant or operator partition.
 */
export async function insertSession(
  transaction: TenantTransaction,
  input: NewSession,
): Promise<IResult<Session, IRequestError>> {
  const [session] = await transaction.database
    .insert(identitySession)
    .values({ ...input, tenantId: transaction.tenantId })
    .returning();
  if (session === undefined) return err(internalError("The session was not inserted."));
  return ok(session);
}
