import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IMail } from "@fundusstack/server-sdk/mail";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { Transporter } from "nodemailer";
import { SEND_TIMEOUT_MS } from "../constants/SEND_TIMEOUT_MS.ts";
import { deliveryErrorOf } from "./deliveryErrorOf.ts";
import { messageOf } from "./messageOf.ts";
import { withTimeout } from "./withTimeout.ts";

/** The answer when the mail server takes longer than `SEND_TIMEOUT_MS`. */
const TOO_SLOW = {
  code: "unavailable",
  detail: "The mail server did not take the mail in time.",
  log: { smtpError: "ETIMEDOUT" },
} as const;

/**
 * Hands one mail to the mail server and translates its answer
 * (`deliveryErrorOf`). After `SEND_TIMEOUT_MS` it answers `503`, so that the
 * platform gets its answer within the 10 seconds of the contract; the
 * delivery itself goes on and may still succeed.
 *
 * @param transport - The SMTP transport.
 * @param mail - The mail the platform posted.
 * @returns Nothing when the mail server accepted the mail, or the answer of the contract.
 */
export async function deliverMail(
  transport: Transporter,
  mail: IMail,
): Promise<IResult<undefined, IRequestError>> {
  const sending = attempt(() => transport.sendMail(messageOf(mail))).then(
    (sent): IResult<undefined, IRequestError> =>
      sent.isOk ? ok(undefined) : err(deliveryErrorOf(sent.error)),
  );
  return withTimeout(sending, SEND_TIMEOUT_MS, TOO_SLOW);
}
