import { attempt } from "@fundusstack/core";
import { sendMail } from "../../../services/sendMail.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISendSignInCodeMailArgs } from "../interfaces/ISendSignInCodeMailArgs.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Sends the mail with a sign-in code without waiting for the mail server,
 * so the answer takes as long whether or not the address can sign in. A
 * failure is logged.
 *
 * @param context - The context of the request.
 * @param input - The address and the code.
 */
export function sendSignInCodeMail(context: IRequestContext, input: ISendSignInCodeMailArgs): void {
  const minutes = Math.max(1, Math.round(usePlatformConfig().durations.signInCode / 60_000));
  const text = [
    `Your sign-in code is ${input.code}.`,
    "",
    `It is valid for ${minutes} minutes. If you did not try to sign in, ignore this mail.`,
  ].join("\n");
  void attempt(() => sendMail({ to: input.to, subject: "Your sign-in code", text })).then((sent) => {
    if (!sent.isOk) context.logger.error("sign-in code mail failed", { error: sent.error });
  });
}
