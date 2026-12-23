import type { INewMail } from "../../../interfaces/INewMail.ts";
import type { ISignInCodeMailArgs } from "../interfaces/ISignInCodeMailArgs.ts";
import { SIGN_IN_CODE_MAIL_TEXTS } from "../constants/SIGN_IN_CODE_MAIL_TEXTS.ts";
import { fillMailText } from "../../../services/fillMailText.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The mail with a sign-in code, in the language of the one signing in:
 * about the sign-in, so a resent code replaces it, and expiring with the
 * code. The code stands on its own, so it is easy to read and copy.
 *
 * @param input - The address, its language, the code, the sign-in, its subject and when the code expires.
 * @returns The mail to queue.
 */
export function signInCodeMailOf(input: ISignInCodeMailArgs): INewMail {
  const minutes = Math.max(1, Math.round(usePlatformConfig().durations.signInCode / 60_000));
  const texts = SIGN_IN_CODE_MAIL_TEXTS[input.language];
  return {
    kind: "sign-in-code",
    to: input.to,
    userId: input.subjectId,
    topic: input.signInId,
    language: input.language,
    message: {
      subject: texts.subject,
      preview: texts.preview,
      heading: texts.heading,
      paragraphs: [texts.intro],
      code: input.code,
      notes: [
        minutes === 1 ? texts.validityOneMinute : fillMailText(texts.validity, { minutes }),
        texts.unexpected,
      ],
    },
    expiresAt: input.expiresAt,
  };
}
