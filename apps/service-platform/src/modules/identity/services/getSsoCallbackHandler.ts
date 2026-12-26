import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { readCookie, type IOperationResult, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetSsoCallbackRequest } from "../interfaces/IGetSsoCallbackRequest.ts";
import { clearedInteractionCookie } from "./clearedInteractionCookie.ts";
import { completeSsoSignIn } from "./completeSsoSignIn.ts";
import { INTERACTION_COOKIE_NAME } from "./INTERACTION_COOKIE_NAME.ts";
import { toSessionCookie } from "./toSessionCookie.ts";

/**
 * `GET /auth/sso/callback`: the browser comes back from an identity
 * provider; redirects it to the return path with the session cookie, or to
 * the sign-in screen with `error=sso_failed`. The interaction cookie is
 * removed either way. Never cached.
 *
 * @param context - The request.
 * @param input - The query and the provisioning; the interaction cookie is read here.
 * @returns The redirect, or the `404` of a host without a tenant.
 */
export async function getSsoCallbackHandler(
  context: IRequestContext,
  input: IGetSsoCallbackRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const outcome = await completeSsoSignIn(context, {
    ...input,
    interactionSecret: readCookie(context.request, INTERACTION_COOKIE_NAME),
  });
  if (!outcome.isOk) return outcome;
  const issued = outcome.value.issuedSession;
  const sessionCookie =
    issued === undefined
      ? []
      : [
          toSessionCookie(context, {
            realm: outcome.value.realm,
            token: issued.token,
            maxAgeMs: issued.session.expiresAt.getTime() - Date.now(),
          }),
        ];
  return ok({
    status: 302,
    headers: { location: outcome.value.location, "cache-control": "no-store" },
    cookies: [...sessionCookie, clearedInteractionCookie()],
  });
}
