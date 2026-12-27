import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ISignIn } from "../interfaces/ISignIn.ts";

/**
 * Refuses with `429` `rate_limited` and `Retry-After` when the code of a
 * sign-in may not be sent again yet, or no resend is left.
 *
 * @param signIn - The sign-in.
 * @param at - Now.
 * @returns Nothing, or the `429`.
 */
export function assertResendAvailable(signIn: ISignIn, at: Date): IResult<void, IRequestError> {
  const availableAt = signIn.resendsRemaining > 0 ? signIn.resendAvailableAt : null;
  if (availableAt !== null && availableAt.getTime() <= at.getTime()) return ok(undefined);
  const until = availableAt ?? signIn.expiresAt;
  const retryAfter = String(Math.max(1, Math.ceil((until.getTime() - at.getTime()) / 1000)));
  return err({
    code: "rate_limited",
    detail: "The code cannot be sent again yet.",
    headers: { "retry-after": retryAfter },
  });
}
