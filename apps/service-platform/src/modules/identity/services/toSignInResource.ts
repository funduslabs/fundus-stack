import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IToSignInResourceArgs } from "../interfaces/IToSignInResourceArgs.ts";
import { effectiveStatusOf } from "./effectiveStatusOf.ts";

/**
 * Turns a sign-in into its `sign-ins` resource. Before the email code is
 * verified it looks the same whether or not the address can sign in.
 *
 * @param _context - The request context, unused.
 * @param input - The sign-in and the moment its status is shown for.
 * @returns The JSON:API resource.
 */
export function toSignInResource(_context: IRequestContext, input: IToSignInResourceArgs): IJsonApiResource {
  const { signIn } = input;
  const resendAvailableAt = signIn.resendsRemaining > 0 ? signIn.resendAvailableAt : null;
  return {
    type: "sign-ins",
    id: signIn.id,
    attributes: {
      ...(signIn.email === null ? {} : { email: signIn.email }),
      principalType: signIn.principalType,
      method: signIn.method,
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
