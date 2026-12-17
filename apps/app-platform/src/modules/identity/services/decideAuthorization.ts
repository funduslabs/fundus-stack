import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IAuthorizationDecision } from "../interfaces/IAuthorizationDecision.ts";
import type { IAuthorizationDocument } from "../interfaces/IAuthorizationDocument.ts";
import { isFollowable } from "./isFollowable.ts";
import { sendJsonApi } from "./sendJsonApi.ts";

/**
 * Approves or denies a pending authorization and answers where the browser
 * goes: the application's `redirect_uri` with the code, or with
 * `error=access_denied`. It must be the callback the consent screen showed
 * (scheme, host and path), so the browser never goes elsewhere.
 *
 * @param fetch The platform's `fetch` of the screens without the console.
 * @param decision The authorization and the user's answer.
 * @returns The URL to go to; `undefined` when the answer names none to follow.
 */
export async function decideAuthorization(
  fetch: PlatformFetch,
  decision: IAuthorizationDecision,
): Promise<string | undefined> {
  const { authorization, isApproved } = decision;
  const document = await sendJsonApi<IAuthorizationDocument>(fetch, {
    method: "POST",
    path: `/auth/authorizations/${encodeURIComponent(authorization.id)}/decision`,
    body: { data: { type: "authorization-decisions", attributes: { approved: isApproved } } },
  });
  const redirectUri = document?.meta?.redirectUri;
  return redirectUri !== undefined && isFollowable(redirectUri, authorization.redirectUri)
    ? redirectUri
    : undefined;
}
