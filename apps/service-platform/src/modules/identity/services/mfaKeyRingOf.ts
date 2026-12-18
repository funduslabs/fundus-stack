import { installationKeyOwner, type KeyRing } from "@fundusstack/secrets";
import type { IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";

/**
 * The data keys of the authenticator secrets of a realm: those of the
 * tenant, or of the installation for operators. Get it before the
 * transaction that uses it.
 */
export function mfaKeyRingOf(
  context: RequestContext,
  realm: SignInRealm,
): Promise<IResult<KeyRing, RequestError>> {
  return keyRingOf(context, realm.kind === "user" ? realm.tenant.id : installationKeyOwner);
}
