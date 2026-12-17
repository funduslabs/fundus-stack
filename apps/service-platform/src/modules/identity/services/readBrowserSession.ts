import { readCookie, sessionCookieNames } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { authenticateSession } from "../services/authenticateSession.ts";
import type { BrowserSession } from "../interfaces/BrowserSession.ts";

/**
 * The signed-in user of the browser on the tenant host, from the
 * `__Host-fundus_session` cookie, which the public authorization endpoint reads
 * itself; `undefined` without a valid session.
 */
export async function readBrowserSession(context: RequestContext): Promise<BrowserSession | undefined> {
  const token = readCookie(context.request, sessionCookieNames.user);
  const tenant = context.tenant;
  if (token === undefined || tenant === undefined) return undefined;
  const principal = await authenticateSession(context, { realm: { kind: "user", tenant }, token });
  if (principal?.type !== "user" || principal.credential.type !== "session") return undefined;
  context.identifyCaller({ sub: principal.id, tenantId: principal.tenantId });
  return { principal, credential: principal.credential };
}
