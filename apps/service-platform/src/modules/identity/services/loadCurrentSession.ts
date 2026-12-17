import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Session } from "../interfaces/Session.ts";
import { findSession } from "../repositories/findSession.ts";
import { sessionIdOf } from "./sessionIdOf.ts";

/**
 * Loads the session the request was authenticated with, locked for the
 * transaction.
 */
export async function loadCurrentSession(
  context: RequestContext,
  transaction: TenantTransaction,
): Promise<Session> {
  const sessionId = sessionIdOf(context) ?? "";
  const session = await findSession(transaction, { sessionId });
  if (session === undefined) throw new Error(`The session ${sessionId} of the request is gone.`);
  return session;
}
