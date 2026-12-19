import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAuthorizationRequest } from "../interfaces/IAuthorizationRequest.ts";
import { screenUrlOf } from "./screenUrlOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The sign-in screen for an authorization request: `returnTo` is the
 * request itself (same origin), without what the sign-in fulfils, so it
 * does not ask again: `prompt=login`, and `max_age`, which the new sign-in
 * meets (the ID token's `auth_time` tells the client when it happened;
 * `max_age=0` would otherwise loop). Other prompts (`consent`) stay.
 * `prompt=login` tells the screen to sign in even with a session: for
 * `prompt=login`, and for `max_age`, whose session is too old.
 * `login_hint` prefills the address.
 *
 * @param context - The request.
 * @param request - The authorization request.
 * @param issuer - The issuer of the host's tenant.
 * @returns The URL of the sign-in screen.
 */
export function signInScreenOf(
  context: IRequestContext,
  request: IAuthorizationRequest,
  issuer: string,
): string {
  const again = new URL(context.url);
  if (request.prompt === "login") again.searchParams.delete("prompt");
  again.searchParams.delete("max_age");
  return screenUrlOf(issuer, {
    path: usePlatformConfig().oauth.signInPath,
    parameters: {
      returnTo: `${again.pathname}${again.search}`,
      ...(request.login_hint === undefined ? {} : { login_hint: request.login_hint }),
      ...(request.prompt === "login" || request.max_age !== undefined ? { prompt: "login" } : {}),
    },
  });
}
