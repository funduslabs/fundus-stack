import type { IRequestError } from "@fundusstack/server-sdk/http";
import { UNAVAILABLE_REASONS } from "../constants/UNAVAILABLE_REASONS.ts";
import { smtpFailureSchema } from "../schemas/smtpFailureSchema.ts";

/** The codes of nodemailer under which a permanent reply of the mail server refuses this one mail. */
const MAIL_FAILURES = ["EENVELOPE", "EMESSAGE"] as const;

/** The reason of `UNAVAILABLE_REASONS` for a code of nodemailer, if it has one. */
function reasonOf(code: string | undefined): string | undefined {
  return Object.entries(UNAVAILABLE_REASONS).find(([known]) => known === code)?.[1];
}

/**
 * Translates a failed delivery into the answer of the contract. A permanent
 * reply (`5xx`) to the sender, the recipient or the message refuses the mail
 * for good: `422` `mail_refused`. Everything else is a reason to try again
 * later: `503` `unavailable`, among them a wrong password, a server that
 * cannot be reached or refuses TLS, and a temporary reply (`4xx`). Neither
 * answer repeats the reply of the mail server, which can name the recipient;
 * the code and the reply code are logged with a `503`.
 *
 * @param error - What nodemailer failed with.
 * @returns The answer to the platform.
 */
export function deliveryErrorOf(error: unknown): IRequestError {
  const failure = smtpFailureSchema.safeParse(error);
  const { code, responseCode } = failure.success ? failure.data : {};
  const log = { smtpError: code, smtpReply: responseCode };
  if (responseCode !== undefined && responseCode >= 500 && MAIL_FAILURES.some((known) => known === code)) {
    return {
      code: "mail_refused",
      detail: `The mail server refused the mail for good (reply ${responseCode}).`,
      log,
      cause: error,
    };
  }
  const reason =
    reasonOf(code) ??
    (responseCode === undefined
      ? "The mail server did not take the mail."
      : `The mail server asked to try again later (reply ${responseCode}).`);
  return { code: "unavailable", detail: reason, log, cause: error };
}
