import type { IPrincipal } from "../../../interfaces/IPrincipal.ts";
import type { ISession } from "../interfaces/ISession.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * The principal of an authenticated session.
 *
 * @param realm - The realm of the session: a user of a tenant, or an operator.
 * @param session - The session whose subject and credential the principal carries.
 * @returns The user or operator principal.
 */
export function toPrincipal(realm: ISignInRealm, session: ISession): IPrincipal {
  const credential = {
    type: "session" as const,
    sessionId: session.id,
    authenticatedAt: session.authenticatedAt,
    hasMfa: session.hasMfa,
    method: session.method,
    amr: session.amr,
  };
  return realm.kind === "user"
    ? { type: "user", id: session.subjectId, tenantId: realm.tenant.id, email: session.email, credential }
    : { type: "operator", id: session.subjectId, email: session.email, credential };
}
