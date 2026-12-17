import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { setUserMfaEnabled } from "../../../repositories/setUserMfaEnabled.ts";
import type { UserInTransactionInput } from "../interfaces/UserInTransactionInput.ts";
import { countActiveMfaFactors } from "../repositories/countActiveMfaFactors.ts";

/**
 * Sets the user's `mfaEnabled` to whether an active authenticator app is
 * left, after one was removed.
 */
export async function syncUserMfaEnabled(
  _context: ApplicationContext,
  input: UserInTransactionInput,
): Promise<void> {
  const active = await countActiveMfaFactors(input.transaction, { subjectId: input.userId });
  await setUserMfaEnabled(input.transaction, { userId: input.userId, mfaEnabled: active > 0 });
}
