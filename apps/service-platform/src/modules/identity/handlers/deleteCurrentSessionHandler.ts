import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toSessionCookie } from "../mappers/toSessionCookie.ts";
import { endCurrentSession } from "../services/endCurrentSession.ts";

/**
 * `DELETE /auth/sessions/current`: signs out and clears the session cookie.
 */
export const deleteCurrentSessionHandler: OperationHandler<"deleteCurrentSession"> = async (context) => {
  const realm = await endCurrentSession(context);
  return { status: 204, cookies: [toSessionCookie(context, { realm, token: "", maxAgeMs: 0 })] };
};
