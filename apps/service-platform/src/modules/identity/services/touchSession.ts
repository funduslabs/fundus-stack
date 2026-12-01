import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Session } from "../interfaces/Session.ts";
import type { TouchSessionInput } from "../interfaces/TouchSessionInput.ts";
import { shortenAddress } from "../mappers/shortenAddress.ts";
import { updateSession } from "../repositories/updateSession.ts";

/**
 * Records a request on a session: `lastActiveAt` and the shortened client
 * address, at most once per `durations.sessionActivity`.
 */
export async function touchSession(context: RequestContext, input: TouchSessionInput): Promise<Session> {
  const sinceLastActivity = input.at.getTime() - input.session.lastActiveAt.getTime();
  if (sinceLastActivity < context.config.durations.sessionActivity) return input.session;
  return updateSession(input.transaction, {
    sessionId: input.session.id,
    changes: { lastActiveAt: input.at, ipAddress: shortenAddress(context.clientAddress) },
  });
}
