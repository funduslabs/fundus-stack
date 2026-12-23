import type { IClaimedMail } from "../interfaces/IClaimedMail.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * When a mail that the mail service did not take is tried again: after
 * `durations.mailRetry`, doubled with every failed attempt, never longer than
 * `durations.mailRetryLimit`, and never sooner than the mail service's
 * `Retry-After`. With the defaults (5 s, up to 1 hour) a sign-in code valid
 * for 10 minutes gets 7 attempts (after 0, 5, 15, 35, 75, 155 and 315 s).
 *
 * @param mail - The claimed mail, with its attempts before this one.
 * @param retryAfterSeconds - The `Retry-After` of the mail service, if it sent one.
 * @param now - The time of the failed attempt, in milliseconds.
 * @returns The time of the next attempt; `undefined` when it would come at or after the expiry.
 */
export function nextMailAttemptOf(
  mail: Pick<IClaimedMail, "attempts" | "expiresAt">,
  retryAfterSeconds: number | undefined,
  now: number,
): Date | undefined {
  const { mailRetry, mailRetryLimit } = usePlatformConfig().durations;
  const backoff = Math.min(mailRetry * 2 ** mail.attempts, mailRetryLimit);
  const wait = Math.max(backoff, (retryAfterSeconds ?? 0) * 1000);
  const next = now + wait;
  return next < mail.expiresAt.getTime() ? new Date(next) : undefined;
}
