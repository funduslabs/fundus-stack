import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * When the code of a sign-in can be sent again: after the pause that follows
 * its own mails (`claimSignInCode`), so it tells nothing about other
 * sign-ins of the address.
 *
 * @param resendsRemaining - The resends the sign-in has left.
 * @param now - Now, in milliseconds.
 * @returns The time, or `null` when no resend is left.
 */
export function nextResendAt(resendsRemaining: number, now: number): Date | null {
  if (resendsRemaining <= 0) return null;
  const { durations, signIn } = usePlatformConfig();
  const grown = durations.signInCodeResend * 4 ** Math.max(0, signIn.maxResends - resendsRemaining);
  return new Date(
    now + Math.max(durations.signInCodeResend, Math.min(grown, durations.signInCodePauseLimit)),
  );
}
