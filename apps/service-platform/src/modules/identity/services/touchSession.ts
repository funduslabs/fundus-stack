import { ok, type IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { Session } from "../interfaces/Session.ts";
import type { TouchSessionInput } from "../interfaces/TouchSessionInput.ts";
import { shortenAddress } from "./shortenAddress.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Records a request on a session: `lastActiveAt` and the shortened client
 * address, at most once per `durations.sessionActivity`.
 */
export async function touchSession(
  context: RequestContext,
  input: TouchSessionInput,
): Promise<IResult<Session, IRequestError>> {
  const sinceLastActivity = input.at.getTime() - input.session.lastActiveAt.getTime();
  if (sinceLastActivity < usePlatformConfig().durations.sessionActivity) return ok(input.session);
  return updateSession(input.transaction, {
    sessionId: input.session.id,
    changes: { lastActiveAt: input.at, ipAddress: shortenAddress(context.clientAddress) },
  });
}
