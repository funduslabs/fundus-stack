import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { INextResendAtArgs } from "../interfaces/INextResendAtArgs.ts";

/**
 * When the code of a sign-in can be sent again: once the address can get
 * another mail (`claimSignInCode`), so a resend never goes without one, and
 * no sooner than `durations.signInCodeResend`.
 *
 * @param input - The resends left, now, when the sign-in expires and the wait for the next mail.
 * @returns The time, or `null` when no resend is left or the sign-in expires before.
 */
export function nextResendAt(input: INextResendAtArgs): Date | null {
  if (input.resendsRemaining <= 0) return null;
  const { signInCodeResend } = usePlatformConfig().durations;
  const at = new Date(input.now + Math.max(signInCodeResend, input.nextMailInMs));
  return at < input.expiresAt ? at : null;
}
