import type { IPrincipal } from "../../../interfaces/IPrincipal.ts";
import type { ISession } from "../interfaces/ISession.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * The principal of an authenticated session.
 */
export function toPrincipal(realm: ISignInRealm, session: ISession): IPrincipal {
  const credential = {
    type: "session" as const,
    sessionId: session.id,
    authenticatedAt: session.authenticatedAt,
    hasMfa: session.hasMfa,
  };
  return realm.kind === "user"
    ? { type: "user", id: session.subjectId, tenantId: realm.tenant.id, email: session.email, credential }
    : { type: "operator", id: session.subjectId, email: session.email, credential };
}
