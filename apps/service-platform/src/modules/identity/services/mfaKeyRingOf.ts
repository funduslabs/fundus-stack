import { installationKeyOwner, type KeyRing } from "@fundusstack/secrets";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";

/**
 * The data keys of the authenticator secrets of a realm: those of the
 * tenant, or of the installation for operators. Get it before the
 * transaction that uses it.
 */
export function mfaKeyRingOf(context: RequestContext, realm: SignInRealm): Promise<KeyRing> {
  return context.dataKeys.keyRingOf(realm.kind === "user" ? realm.tenant.id : installationKeyOwner);
}
