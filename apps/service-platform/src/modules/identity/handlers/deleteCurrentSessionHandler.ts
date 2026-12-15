import type { OperationResult } from "@fundusstack/server";
import { toSessionCookie } from "../mappers/toSessionCookie.ts";
import { endCurrentSession } from "../services/endCurrentSession.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * `DELETE /auth/sessions/current`: signs out and clears the session cookie.
 */
export async function deleteCurrentSessionHandler(context: RequestContext): Promise<OperationResult> {
  const realm = await endCurrentSession(context);
  return { status: 204, cookies: [toSessionCookie(context, { realm, token: "", maxAgeMs: 0 })] };
}
