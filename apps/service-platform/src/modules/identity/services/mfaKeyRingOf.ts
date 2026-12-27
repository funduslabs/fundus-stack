import { INSTALLATION_KEY_OWNER, type IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * The data keys of the authenticator secrets of a realm: those of the
 * tenant, or of the installation for operators. Get it before the
 * transaction that uses it.
 *
 * @param realm - The realm whose keys are wanted: a tenant's, or the operators'.
 * @returns The key ring, or the error of loading it.
 */
export function mfaKeyRingOf(realm: ISignInRealm): Promise<IResult<IKeyRing, IRequestError>> {
  return keyRingOf(realm.kind === "user" ? realm.tenant.id : INSTALLATION_KEY_OWNER);
}
