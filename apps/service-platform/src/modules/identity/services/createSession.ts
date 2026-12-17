import { createUuidV7 } from "@fundusstack/core";
import { createOpaqueToken } from "../../../shared/crypto/createOpaqueToken.ts";
import { hashToken } from "../../../shared/crypto/hashToken.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { recordUserSignIn } from "../../../repositories/recordUserSignIn.ts";
import type { CreateSessionInput } from "../interfaces/CreateSessionInput.ts";
import type { IssuedSession } from "../interfaces/IssuedSession.ts";
import { shortenAddress } from "../mappers/shortenAddress.ts";
import { insertSession } from "../repositories/insertSession.ts";
import { eventTypeOf } from "./eventTypeOf.ts";

/**
 * Creates a browser session for `durations.session`, records the sign-in
 * of a user, and emits `platform.session.created` (`platform.operator_session.created`).
 * Returns the token for the cookie; only its hash is stored.
 */
export async function createSession(
  context: RequestContext,
  input: CreateSessionInput,
): Promise<IssuedSession> {
  const token = createOpaqueToken();
  const now = new Date();
  const session = await insertSession(input.transaction, {
    id: createUuidV7(),
    tokenHash: hashToken(token),
    principalType: input.realm.kind,
    subjectId: input.subjectId,
    email: input.email,
    method: "email_code",
    mfa: input.mfa,
    authenticatedAt: now,
    lastActiveAt: now,
    expiresAt: new Date(now.getTime() + context.config.durations.session),
    userAgent: context.request.headers.get("user-agent"),
    ipAddress: shortenAddress(context.clientAddress),
  });
  if (input.realm.kind === "user")
    await recordUserSignIn(input.transaction, { userId: input.subjectId, at: now });
  await emitEvent(input.transaction, {
    type: eventTypeOf(input.realm, "session.created"),
    actor: { type: "user", id: input.subjectId },
    data: { sessionId: session.id, mfa: session.mfa },
  });
  return { session, token };
}
