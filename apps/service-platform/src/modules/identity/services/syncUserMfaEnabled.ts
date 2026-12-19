import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { setUserMfaEnabled } from "../../../repositories/setUserMfaEnabled.ts";
import type { ISyncUserMfaEnabledArgs } from "../interfaces/ISyncUserMfaEnabledArgs.ts";
import { countActiveMfaFactors } from "../repositories/countActiveMfaFactors.ts";

/**
 * Sets the user's `isMfaEnabled` to whether an active authenticator app is
 * left, after one was removed.
 *
 * @param _context - The work context, unused.
 * @param input - The tenant transaction and the id of the user.
 */
export async function syncUserMfaEnabled(
  _context: IWorkContext,
  input: ISyncUserMfaEnabledArgs,
): Promise<void> {
  const active = await countActiveMfaFactors(input.transaction, { subjectId: input.userId });
  await setUserMfaEnabled(input.transaction, { userId: input.userId, isMfaEnabled: active > 0 });
}
