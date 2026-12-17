import type { PlatformFetch } from "@fundusstack/module-sdk";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import type { IAuthorizationDecision } from "../interfaces/IAuthorizationDecision.ts";
import type { IAuthorizationDocument } from "../interfaces/IAuthorizationDocument.ts";
import { isFollowable } from "../services/isFollowable.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";

/**
 * Approves or denies a pending authorization
 * (`POST /auth/authorizations/{id}/decision`) and answers where the
 * browser goes: the application's `redirect_uri` with the code, or with
 * `error=access_denied`. It must be the callback the consent screen showed,
 * so the browser never goes elsewhere; any other answer fails.
 *
 * @param fetch The platform's `fetch` of the screens without the console.
 * @returns The mutation, whose value is the URL to go to.
 */
export function useDecideAuthorization(
  fetch: PlatformFetch,
): UseMutationResult<string, Error, IAuthorizationDecision> {
  return useMutation({
    mutationFn: async ({ authorization, isApproved }) => {
      const document = await sendJsonApi<IAuthorizationDocument>(fetch, {
        method: "POST",
        path: `/auth/authorizations/${encodeURIComponent(authorization.id)}/decision`,
        body: { data: { type: "authorization-decisions", attributes: { approved: isApproved } } },
      });
      const redirectUri = document?.meta?.redirectUri;
      if (redirectUri === undefined || !isFollowable(redirectUri, authorization.redirectUri)) {
        throw new Error("The decision has no redirect URI to follow.");
      }
      return redirectUri;
    },
  });
}
