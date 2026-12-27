import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { recordUserSignIn } from "../../../repositories/recordUserSignIn.ts";
import type { ICreateSessionArgs } from "../interfaces/ICreateSessionArgs.ts";
import type { IIssuedSession } from "../interfaces/IIssuedSession.ts";
import { shortenAddress } from "./shortenAddress.ts";
import { insertSession } from "../repositories/insertSession.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Creates a browser session for `durations.session`, records the sign-in
 * of a user, and emits `platform.session.created` (`platform.operator_session.created`)
 * with the method of the sign-in.
 * Returns the token for the cookie; only its hash is stored.
 *
 * @param context - The context of the request.
 * @param input - The transaction, the realm and the subject.
 * @returns The session and its token, or why it could not be stored.
 */
export async function createSession(
  context: IRequestContext,
  input: ICreateSessionArgs,
): Promise<IResult<IIssuedSession, IRequestError>> {
  const token = createOpaqueToken();
  const now = new Date();
  const inserted = await insertSession(input.transaction, {
    id: createUuidV7(),
    tokenHash: hashToken(token),
    principalType: input.realm.kind,
    subjectId: input.subjectId,
    email: input.email,
    method: input.method ?? "email_code",
    identityProviderId: input.identityProviderId ?? null,
    amr: input.amr ?? null,
    hasMfa: input.hasMfa,
    isBreakGlass: input.isBreakGlass ?? false,
    authenticatedAt: now,
    lastActiveAt: now,
    expiresAt: new Date(now.getTime() + usePlatformConfig().durations.session),
    userAgent: context.request.headers.get("user-agent"),
    ipAddress: shortenAddress(context.clientAddress),
  });
  if (!inserted.isOk) return inserted;
  const session = inserted.value;
  if (input.realm.kind === "user")
    await recordUserSignIn(input.transaction, { userId: input.subjectId, at: now });
  await emitEvent(input.transaction, {
    type: eventTypeOf(input.realm, "session.created"),
    actor: { type: "user", id: input.subjectId },
    data: {
      sessionId: session.id,
      hasMfa: session.hasMfa,
      method: session.method,
      ...(session.identityProviderId === null ? {} : { identityProviderId: session.identityProviderId }),
    },
  });
  return ok({ session, token });
}
