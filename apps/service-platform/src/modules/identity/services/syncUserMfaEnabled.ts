import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { setUserMfaEnabled } from "../../directory/index.ts";
import type { UserInTransactionInput } from "../interfaces/UserInTransactionInput.ts";
import { countActiveMfaFactors } from "../repositories/countActiveMfaFactors.ts";

/**
 * Sets the user's `mfaEnabled` to whether an active authenticator app is
 * left, after one was removed.
 */
export async function syncUserMfaEnabled(
  _context: RequestContext,
  input: UserInTransactionInput,
): Promise<void> {
  const active = await countActiveMfaFactors(input.transaction, { subjectId: input.userId });
  await setUserMfaEnabled(input.transaction, { userId: input.userId, mfaEnabled: active > 0 });
}
