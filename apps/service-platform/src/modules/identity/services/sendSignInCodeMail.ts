import { sendMail } from "../../../shared/clients/mailer/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInCodeMailInput } from "../interfaces/SignInCodeMailInput.ts";

/**
 * Sends the mail with a sign-in code without waiting for the mail server,
 * so the answer takes as long whether or not the address can sign in. A
 * failure is logged.
 */
export function sendSignInCodeMail(context: RequestContext, input: SignInCodeMailInput): void {
  const minutes = Math.max(1, Math.round(context.config.durations.signInCode / 60_000));
  sendMail(context, {
    to: input.to,
    subject: "Your sign-in code",
    text: [
      `Your sign-in code is ${input.code}.`,
      "",
      `It is valid for ${minutes} minutes. If you did not try to sign in, ignore this mail.`,
    ].join("\n"),
  }).catch((error: unknown) => {
    context.logger.error("sign-in code mail failed", {
      cause: error instanceof Error ? error.message : error,
    });
  });
}
