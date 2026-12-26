import { ok, type IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISession } from "../interfaces/ISession.ts";
import type { ITouchSessionArgs } from "../interfaces/ITouchSessionArgs.ts";
import { shortenAddress } from "./shortenAddress.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Records a request on a session: `lastActiveAt` and the shortened client
 * address, at most once per `durations.sessionActivity`.
 *
 * @param context - The request context with the client address.
 * @param input - The transaction, the session and the moment of the request.
 * @returns The session, updated or as it was, or the error of updating it.
 */
export async function touchSession(
  context: IRequestContext,
  input: ITouchSessionArgs,
): Promise<IResult<ISession, IRequestError>> {
  const sinceLastActivity = input.at.getTime() - input.session.lastActiveAt.getTime();
  if (sinceLastActivity < usePlatformConfig().durations.sessionActivity) return ok(input.session);
  return updateSession(input.transaction, {
    sessionId: input.session.id,
    changes: { lastActiveAt: input.at, ipAddress: shortenAddress(context.clientAddress) },
  });
}
