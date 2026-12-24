import { findUserByEmail } from "../../../repositories/findUserByEmail.ts";
import type { IFindSignInSubjectArgs } from "../interfaces/IFindSignInSubjectArgs.ts";
import { isInventedPerson } from "../../../services/isInventedPerson.ts";
import { mayUseEmailCode } from "./mayUseEmailCode.ts";
import { operatorIdOf } from "../../../services/operatorIdOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Who signs in with an address: an operator listed in `platform.operators`,
 * or an active user of the tenant who may use an email code there
 * (`mayUseEmailCode`: only break-glass users while the organization enforces
 * single sign-on) and is no invented person of a demo (`isInventedPerson`). `null` when the address cannot sign in; the caller answers
 * the same either way.
 *
 * @param input - The realm, the address entered and the transaction the user is looked up in.
 * @returns The id of the user or operator, or `null`.
 */
export async function findSignInSubject(input: IFindSignInSubjectArgs): Promise<string | null> {
  if (input.realm.kind === "operator") {
    return usePlatformConfig().operators.includes(input.email) ? operatorIdOf(input.email) : null;
  }
  if (isInventedPerson(input.realm.tenant, input.email)) return null;
  const user = await findUserByEmail(input.transaction, { email: input.email });
  return user?.status === "active" && mayUseEmailCode(input.realm, user) ? user.id : null;
}
