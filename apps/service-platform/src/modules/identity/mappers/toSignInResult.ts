import type { OperationResult } from "../../../http/dispatcher/interfaces/OperationResult.ts";
import { createResourceDocument } from "../../../http/jsonApi/createResourceDocument.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInResultInput } from "../interfaces/SignInResultInput.ts";
import { toInteractionCookie } from "./toInteractionCookie.ts";
import { toSessionCookie } from "./toSessionCookie.ts";
import { toSignInResource } from "./toSignInResource.ts";

/**
 * The response of a sign-in operation: the `sign-ins` document, the
 * enrolment secret or recovery codes in `meta` (shown once), the
 * interaction cookie of a new sign-in and the session cookie of a
 * completed one.
 */
export function toSignInResult(context: RequestContext, input: SignInResultInput): OperationResult {
  const { outcome } = input;
  const meta = {
    ...(outcome.otpauthUri === undefined ? {} : { secret: outcome.otpauthUri }),
    ...(outcome.recoveryCodes === undefined ? {} : { recoveryCodes: outcome.recoveryCodes }),
  };
  const resource = toSignInResource(context, { signIn: outcome.signIn, at: new Date() });
  const issued = outcome.issuedSession;
  return {
    status: input.status,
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
    ],
  };
}
