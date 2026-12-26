import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Refuses with `403` `reauthentication_required` unless the session of the
 * request proved a factor within `durations.reauthentication` (the sign-in
 * or `POST /auth/sessions/current/reauthenticate`), so a hijacked session
 * cannot change the second factor. A bearer token never proved one.
 *
 * @param context - The context of the request.
 * @returns Nothing, or the refusal.
 */
export function assertRecentAuthentication(context: IRequestContext): IResult<void, IRequestError> {
  const credential = context.principal?.credential;
  const authenticatedAt = credential?.type === "session" ? credential.authenticatedAt.getTime() : 0;
  if (Date.now() - authenticatedAt <= usePlatformConfig().durations.reauthentication) return ok(undefined);
  return err({
    code: "reauthentication_required",
    detail: "Confirm the session first: POST /auth/sessions/current/reauthenticate.",
  });
}
