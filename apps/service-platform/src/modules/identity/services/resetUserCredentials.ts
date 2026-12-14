import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ResetCredentialsInput } from "../interfaces/ResetCredentialsInput.ts";
import { deleteMfaFactorsOfSubject } from "../repositories/deleteMfaFactorsOfSubject.ts";
import { revokeOpenSessions } from "./revokeOpenSessions.ts";
import { syncUserMfaEnabled } from "./syncUserMfaEnabled.ts";

/**
 * Takes a user back to signing in with an email code alone, inside the
 * caller's transaction (the operator's break-glass reset): deletes every
 * authenticator app with its recovery codes, keeps `mfaEnabled` in sync
 * and revokes every open session (`platform.session.revoked`). Returns the ids of
 * the deleted apps.
 */
export async function resetUserCredentials(
  context: RequestContext,
  input: ResetCredentialsInput,
): Promise<string[]> {
  const factorIds = await deleteMfaFactorsOfSubject(input.transaction, { subjectId: input.userId });
  await syncUserMfaEnabled(context, input);
  await revokeOpenSessions(context, input);
  return factorIds;
}
