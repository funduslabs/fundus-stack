import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { Transporter } from "nodemailer";
import { SEND_TIMEOUT_MS } from "../constants/SEND_TIMEOUT_MS.ts";
import { deliveryErrorOf } from "./deliveryErrorOf.ts";
import { withTimeout } from "./withTimeout.ts";

/** The answer when the mail server takes longer than `SEND_TIMEOUT_MS`. */
const TOO_SLOW = {
  code: "unavailable",
  detail: "The mail server did not answer in time.",
  log: { smtpError: "ETIMEDOUT" },
} as const;

/**
 * Whether mails can go out now: connects to the mail server, with TLS as the
 * configuration requires, and signs in with its user, without sending
 * anything. Every failure is `503` `unavailable` (`deliveryErrorOf`).
 *
 * @param transport - The SMTP transport.
 * @returns Nothing when the mail server would take mails, or `unavailable`.
 */
export async function checkMailServer(transport: Transporter): Promise<IResult<undefined, IRequestError>> {
  const checking = attempt(() => transport.verify()).then((checked): IResult<undefined, IRequestError> =>
    checked.isOk ? ok(undefined) : err({ ...deliveryErrorOf(checked.error), code: "unavailable" }),
  );
  return withTimeout(checking, SEND_TIMEOUT_MS, TOO_SLOW);
}
