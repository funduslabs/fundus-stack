import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInResourceInput } from "../interfaces/SignInResourceInput.ts";
import { effectiveStatusOf } from "../services/effectiveStatusOf.ts";

/**
 * Turns a sign-in into its `sign-ins` resource. Before the email code is
 * verified it looks the same whether or not the address can sign in.
 */
export function toSignInResource(_context: RequestContext, input: SignInResourceInput): JsonApiResource {
  const { signIn } = input;
  const resendAvailableAt = signIn.resendsRemaining > 0 ? signIn.resendAvailableAt : null;
  return {
    type: "sign-ins",
    id: signIn.id,
    attributes: {
      email: signIn.email,
      principalType: signIn.principalType,
      status: effectiveStatusOf(signIn, input.at),
      attemptsRemaining: signIn.attemptsRemaining,
      resendAvailableAt: resendAvailableAt?.toISOString() ?? null,
      expiresAt: signIn.expiresAt.toISOString(),
    },
    relationships: {
      session: { data: signIn.sessionId === null ? null : { type: "sessions", id: signIn.sessionId } },
    },
    links: { self: `/api/platform/v1/auth/sign-ins/${signIn.id}` },
  };
}
