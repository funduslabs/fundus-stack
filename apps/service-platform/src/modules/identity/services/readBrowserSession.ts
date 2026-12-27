import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { readCookie, type IRequestError, SESSION_COOKIE_NAMES } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { authenticateSession } from "../services/authenticateSession.ts";
import type { IBrowserSession } from "../interfaces/IBrowserSession.ts";

/**
 * The signed-in user of the browser on the tenant host, from the
 * `__Host-fundus_session` cookie, which the public authorization endpoint reads
 * itself.
 *
 * @param context - The request.
 * @returns The session, `undefined` without a valid one, or why it could not be recorded.
 */
export async function readBrowserSession(
  context: IRequestContext,
): Promise<IResult<IBrowserSession | undefined, IRequestError>> {
  const token = readCookie(context.request, SESSION_COOKIE_NAMES.user);
  const tenant = context.tenant;
  if (token === undefined || tenant === undefined) return ok(undefined);
  const authenticated = await authenticateSession(context, { realm: { kind: "user", tenant }, token });
  if (!authenticated.isOk) return authenticated;
  const principal = authenticated.value;
  if (principal?.type !== "user" || principal.credential.type !== "session") return ok(undefined);
  context.identifyCaller({ sub: principal.id, tenantId: principal.tenantId });
  return ok({ principal, credential: principal.credential });
}
