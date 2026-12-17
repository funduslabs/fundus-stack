import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findUserByEmail } from "../../../repositories/findUserByEmail.ts";
import type { SignInSubjectInput } from "../interfaces/SignInSubjectInput.ts";
import { operatorIdOf } from "./operatorIdOf.ts";

/**
 * Who signs in with an address: an operator listed in `platform.operators`,
 * or an active user of the tenant. `null` when the address cannot sign in.
 */
export async function findSignInSubject(
  context: RequestContext,
  input: SignInSubjectInput,
): Promise<string | null> {
  if (input.realm.kind === "operator") {
    return context.config.operators.includes(input.email) ? operatorIdOf(input.email) : null;
  }
  const user = await findUserByEmail(input.transaction, { email: input.email });
  return user?.status === "active" ? user.id : null;
}
