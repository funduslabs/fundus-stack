import type { INewMail } from "../../../interfaces/INewMail.ts";
import type { ISignInCodeMailArgs } from "../interfaces/ISignInCodeMailArgs.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The mail with a sign-in code: about the sign-in, so a resent code replaces
 * it, and expiring with the code.
 *
 * @param input - The address, the code, the sign-in, its subject and when the code expires.
 * @returns The mail to queue.
 */
export function signInCodeMailOf(input: ISignInCodeMailArgs): INewMail {
  const minutes = Math.max(1, Math.round(usePlatformConfig().durations.signInCode / 60_000));
  return {
    kind: "sign-in-code",
    to: input.to,
    userId: input.subjectId,
    topic: input.signInId,
    subject: "Your sign-in code",
    text: [
      `Your sign-in code is ${input.code}.`,
      "",
      `It is valid for ${minutes} minutes. If you did not try to sign in, ignore this mail.`,
    ].join("\n"),
    expiresAt: input.expiresAt,
  };
}
