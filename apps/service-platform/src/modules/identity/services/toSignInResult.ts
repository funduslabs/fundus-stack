import { createResourceDocument } from "@fundusstack/server-sdk/http";
import type { IOperationResult } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IToSignInResultArgs } from "../interfaces/IToSignInResultArgs.ts";
import { knownBrowserLifetimeOf } from "./knownBrowserLifetimeOf.ts";
import { toInteractionCookie } from "./toInteractionCookie.ts";
import { toKnownBrowserCookie } from "./toKnownBrowserCookie.ts";
import { toSessionCookie } from "./toSessionCookie.ts";
import { toSignInResource } from "./toSignInResource.ts";

/**
 * The response of a sign-in operation: the `sign-ins` document, the
 * enrolment URI or the recovery codes in `meta.credential` (shown once), the
 * authorization request of a single sign-on in `meta.redirectUri`, the
 * interaction cookie of a new sign-in, and the session cookie and the cookie
 * of a known browser of a completed one. Never cached (`Cache-Control: no-store`).
 *
 * @param context - The request context the cookies and resource are built for.
 * @param input - The outcome of the sign-in step and the status to answer with.
 * @returns The operation result.
 */
export function toSignInResult(context: IRequestContext, input: IToSignInResultArgs): IOperationResult {
  const { outcome } = input;
  const meta = {
    ...(outcome.otpauthUri === undefined ? {} : { credential: outcome.otpauthUri }),
    ...(outcome.recoveryCodes === undefined ? {} : { credential: outcome.recoveryCodes }),
    ...(outcome.redirectUri === undefined ? {} : { redirectUri: outcome.redirectUri }),
  };
  const resource = toSignInResource(context, { signIn: outcome.signIn, at: new Date() });
  const issued = outcome.issuedSession;
  return {
    status: input.status,
    headers: { "cache-control": "no-store" },
    document: createResourceDocument({ resource, ...(Object.keys(meta).length > 0 ? { meta } : {}) }),
    cookies: [
      ...(outcome.interactionSecret === undefined
        ? []
        : [toInteractionCookie(context, outcome.interactionSecret)]),
      ...(issued === undefined
        ? []
        : [
            toSessionCookie(context, {
              realm: outcome.realm,
              token: issued.token,
              maxAgeMs: issued.session.expiresAt.getTime() - Date.now(),
            }),
          ]),
      ...(outcome.knownBrowserToken === undefined
        ? []
        : [
            toKnownBrowserCookie({
              value: `${outcome.signIn.id}.${outcome.knownBrowserToken}`,
              maxAgeMs: knownBrowserLifetimeOf(outcome.realm),
            }),
          ]),
    ],
  };
}
