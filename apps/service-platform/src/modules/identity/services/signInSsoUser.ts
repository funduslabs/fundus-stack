import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IIssuedSession } from "../interfaces/IIssuedSession.ts";
import type { ISignInSsoUserArgs } from "../interfaces/ISignInSsoUserArgs.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { isInventedPerson } from "../../../services/isInventedPerson.ts";
import { ssoRefusal } from "./ssoRefusal.ts";
import { createSession } from "./createSession.ts";
import { ssoUserOf } from "./ssoUserOf.ts";

/**
 * Completes a single sign-on in the tenant's transaction: finds, links or
 * creates its user (`ssoUserOf`), creates a session with the method `sso`,
 * the provider and the `amr` it reported (`platform.session.created`), and marks the sign-in
 * `completed` with its user, address and session. MFA is left to the
 * identity provider, so no authenticator code follows. An invented person of
 * a demo is refused (`isInventedPerson`), whatever the provider vouches for.
 *
 * @param context - The request.
 * @param input - The transaction, the realm, the tenant, the sign-in, the identity and the provisioning.
 * @returns The session, or why the sign-in is refused.
 */
export async function signInSsoUser(
  context: IRequestContext,
  input: ISignInSsoUserArgs,
): Promise<IResult<IIssuedSession, IRequestError>> {
  const { transaction, realm, providerSignIn } = input;
  const user = await ssoUserOf(context, { ...providerSignIn, ...input });
  if (!user.isOk) return user;
  if (isInventedPerson(input.tenant, user.value.email)) return err(ssoRefusal("user_cannot_sign_in"));
  const issued = await createSession(context, {
    transaction,
    realm,
    subjectId: user.value.id,
    email: user.value.email,
    hasMfa: false,
    method: "sso",
    identityProviderId: providerSignIn.provider.id,
    amr: providerSignIn.identity.amr,
  });
  if (!issued.isOk) return issued;
  const completed = await updateSignIn(transaction, {
    signInId: input.signIn.id,
    changes: {
      status: "completed",
      subjectId: user.value.id,
      email: user.value.email,
      sessionId: issued.value.session.id,
    },
  });
  return completed.isOk ? ok(issued.value) : completed;
}
