import { findUserById } from "../../../repositories/findUserById.ts";
import type { IMayCompleteEmailCodeArgs } from "../interfaces/IMayCompleteEmailCodeArgs.ts";
import { mayUseEmailCode } from "./mayUseEmailCode.ts";

/**
 * Whether a correct email code still signs its subject in: an operator always,
 * a user while active and allowed an email code (`mayUseEmailCode`). Checked
 * again when the code is verified, so a code sent before the organization
 * enforced single sign-on no longer signs in a user who is not break-glass.
 *
 * @param input - The realm, the transaction and the subject of the sign-in.
 * @returns Whether the sign-in may go on.
 */
export async function mayCompleteEmailCode(input: IMayCompleteEmailCodeArgs): Promise<boolean> {
  if (input.realm.kind === "operator") return true;
  const user = await findUserById(input.transaction, { userId: input.subjectId });
  return user?.status === "active" && mayUseEmailCode(input.realm, user);
}
