import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { findUserByEmail } from "../../../repositories/findUserByEmail.ts";
import type { ISsoUserOfArgs } from "../interfaces/ISsoUserOfArgs.ts";
import { hasExternalIdentityOfUser } from "../repositories/hasExternalIdentityOfUser.ts";
import { insertExternalIdentity } from "../repositories/insertExternalIdentity.ts";
import { canSignInWithSso } from "./canSignInWithSso.ts";
import { ssoRefusal } from "./ssoRefusal.ts";
import { displayNameOf } from "./displayNameOf.ts";
import { vouchedEmailOf } from "./vouchedEmailOf.ts";

/**
 * Links an account of a provider that no user has yet, by the address the
 * provider vouches for (`vouchedEmailOf`): to the user with that address
 * (any case) when the user is active, no break-glass user and has no
 * account at that provider yet; or, without such a user and while
 * `security.isJustInTimeProvisioningEnabled`, to a new user
 * (`provisionUser`). Everything else is refused.
 *
 * @param context - The request.
 * @param input - The transaction, the tenant, the provider, the identity and the provisioning.
 * @returns The linked user, or why the sign-in is refused.
 */
export async function linkSsoUser(
  context: IRequestContext,
  input: ISsoUserOfArgs,
): Promise<IResult<IUser, IRequestError>> {
  const { transaction, provider, identity } = input;
  const email = vouchedEmailOf(provider, identity);
  if (email === undefined) return err(ssoRefusal("email_not_vouched"));
  const existing = await findUserByEmail(transaction, { email });
  const user = existing ?? (await provisionedUserOf(context, input, email));
  if (typeof user === "string") return err(ssoRefusal(user));
  if (!canSignInWithSso(user)) return err(ssoRefusal("user_cannot_sign_in"));
  const userOfProvider = { identityProviderId: provider.id, userId: user.id };
  if (existing !== undefined && (await hasExternalIdentityOfUser(transaction, userOfProvider)))
    return err(ssoRefusal("user_linked_to_another_account"));
  const isLinked = await insertExternalIdentity(transaction, {
    ...userOfProvider,
    subject: identity.subject,
  });
  return isLinked ? ok(user) : err(ssoRefusal("link_conflict"));
}

/** A new user with the address, while just-in-time provisioning is on; otherwise the reason it is not. */
async function provisionedUserOf(
  context: IRequestContext,
  input: ISsoUserOfArgs,
  email: string,
): Promise<IUser | string> {
  if (!input.tenant.settings.security.isJustInTimeProvisioningEnabled) return "unknown_user";
  const displayName = displayNameOf(input.identity, email);
  const created = await input.provisionUser(context, { transaction: input.transaction, email, displayName });
  if (!created.isOk) return "provisioning_failed";
  return created.value ?? "provisioning_conflict";
}
