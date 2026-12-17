import type { Principal } from "../../../interfaces/Principal.ts";
import type { Session } from "../interfaces/Session.ts";
import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";

/**
 * The principal of an authenticated session.
 */
export function toPrincipal(realm: SignInRealm, session: Session): Principal {
  const credential = {
    type: "session" as const,
    sessionId: session.id,
    authenticatedAt: session.authenticatedAt,
    mfa: session.mfa,
  };
  return realm.kind === "user"
    ? { type: "user", id: session.subjectId, tenantId: realm.tenant.id, email: session.email, credential }
    : { type: "operator", id: session.subjectId, email: session.email, credential };
}
