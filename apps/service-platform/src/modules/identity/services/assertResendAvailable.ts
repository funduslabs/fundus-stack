import { FundusError } from "@fundusstack/core";
import type { SignIn } from "../interfaces/SignIn.ts";

/**
 * Throws `429` `rate_limited` with `Retry-After` when the code of a sign-in
 * may not be sent again yet, or no resend is left.
 */
export function assertResendAvailable(signIn: SignIn, at: Date): void {
  const availableAt = signIn.resendsRemaining > 0 ? signIn.resendAvailableAt : null;
  if (availableAt !== null && availableAt.getTime() <= at.getTime()) return;
  const until = availableAt ?? signIn.expiresAt;
  const retryAfter = String(Math.max(1, Math.ceil((until.getTime() - at.getTime()) / 1000)));
  throw new FundusError("rate_limited", "The code cannot be sent again yet.", {
    status: 429,
    details: { headers: { "retry-after": retryAfter } },
  });
}
