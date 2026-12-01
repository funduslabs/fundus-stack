import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AuthorizationRequest } from "../interfaces/AuthorizationRequest.ts";
import { screenUrlOf } from "./screenUrlOf.ts";

/**
 * The sign-in screen for an authorization request: `returnTo` is the
 * request itself (same origin, without `prompt=login`, so it does not ask
 * again), and `prompt=login` tells the screen to sign in even with a
 * session. `login_hint` prefills the address.
 */
export function signInScreenOf(context: RequestContext, request: AuthorizationRequest): string {
  const again = new URL(context.url);
  again.searchParams.delete("prompt");
  return screenUrlOf(context, {
    path: context.config.oauth.signInPath,
    parameters: {
      returnTo: `${again.pathname}${again.search}`,
      ...(request.login_hint === undefined ? {} : { login_hint: request.login_hint }),
      ...(request.prompt === "login" ? { prompt: "login" } : {}),
    },
  });
}
