import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { ISsoUserOfArgs } from "../interfaces/ISsoUserOfArgs.ts";
import { findExternalIdentity } from "../repositories/findExternalIdentity.ts";
import { touchExternalIdentity } from "../repositories/touchExternalIdentity.ts";
import { canSignInWithSso } from "./canSignInWithSso.ts";
import { ssoRefusal } from "./ssoRefusal.ts";
import { linkSsoUser } from "./linkSsoUser.ts";

/**
 * The user a verified identity of a provider signs in as, inside the
 * tenant's transaction. An account linked before (provider and `sub` only)
 * is its user, when that user is active and no break-glass user. An
 * account linked to no user is linked by its verified address
 * (`linkSsoUser`). Every refusal is the same to the browser; the reason is
 * only logged.
 *
 * @param context - The request.
 * @param input - The transaction, the tenant, the provider, the identity and the provisioning.
 * @returns The user, or why the sign-in is refused.
 */
export async function ssoUserOf(
  context: IRequestContext,
  input: ISsoUserOfArgs,
): Promise<IResult<IUser, IRequestError>> {
  const key = { identityProviderId: input.provider.id, subject: input.identity.subject };
  const link = await findExternalIdentity(input.transaction, key);
  if (link === undefined) return linkSsoUser(context, input);
  const user = await findUserById(input.transaction, { userId: link.userId });
  if (!canSignInWithSso(user)) return err(ssoRefusal("linked_user_cannot_sign_in"));
  await touchExternalIdentity(input.transaction, key);
  return ok(user);
}
