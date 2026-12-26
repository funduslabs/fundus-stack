import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { internalError } from "../../../services/internalError.ts";
import type { ISession } from "../interfaces/ISession.ts";
import { findSession } from "../repositories/findSession.ts";
import { sessionIdOf } from "./sessionIdOf.ts";

/**
 * Loads the session the request was authenticated with, locked for the
 * transaction.
 *
 * @param context - The context of the request.
 * @param transaction - The transaction of the realm.
 * @returns The session, or `500` when it is gone.
 */
export async function loadCurrentSession(
  context: IRequestContext,
  transaction: ITenantTransaction,
): Promise<IResult<ISession, IRequestError>> {
  const sessionId = sessionIdOf(context) ?? "";
  const session = await findSession(transaction, { sessionId });
  if (session === undefined) return err(internalError(`The session ${sessionId} of the request is gone.`));
  return ok(session);
}
