import { INSTALLATION_KEY_OWNER, type IKeyRing } from "@fundusstack/secrets";
import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * The data keys of the authenticator secrets of a realm: those of the
 * tenant, or of the installation for operators. Get it before the
 * transaction that uses it.
 */
export function mfaKeyRingOf(realm: ISignInRealm): Promise<IResult<IKeyRing, IRequestError>> {
  return keyRingOf(realm.kind === "user" ? realm.tenant.id : INSTALLATION_KEY_OWNER);
}
