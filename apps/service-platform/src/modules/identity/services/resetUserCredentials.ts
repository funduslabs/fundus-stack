import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IResetUserCredentialsArgs } from "../interfaces/IResetUserCredentialsArgs.ts";
import { deleteMfaFactorsOfSubject } from "../repositories/deleteMfaFactorsOfSubject.ts";
import { revokeOpenSessions } from "./revokeOpenSessions.ts";
import { syncUserMfaEnabled } from "./syncUserMfaEnabled.ts";

/**
 * Takes a user back to signing in with an email code alone, inside the
 * caller's transaction (the break-glass reset of an operator or a server command): deletes every
 * authenticator app with its recovery codes, keeps `isMfaEnabled` in sync
 * and revokes every open session (`platform.session.revoked`). Returns the ids of
 * the deleted apps.
 *
 * @param context - The context of the application.
 * @param input - The transaction, the user, the reason and the actor.
 * @returns The ids of the deleted apps, or why a session could not be revoked.
 */
export async function resetUserCredentials(
  context: IWorkContext,
  input: IResetUserCredentialsArgs,
): Promise<IResult<string[], IRequestError>> {
  const factorIds = await deleteMfaFactorsOfSubject(input.transaction, { subjectId: input.userId });
  await syncUserMfaEnabled(context, input);
  const revoked = await revokeOpenSessions(context, input);
  return revoked.isOk ? ok(factorIds) : revoked;
}
