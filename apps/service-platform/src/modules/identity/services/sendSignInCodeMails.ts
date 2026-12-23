import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";

/**
 * After the commit of a sign-in: sends the kept mail with the code over
 * SMTP without waiting for the mail server, so the answer takes as long
 * whether or not the address can sign in. A failure is logged. A queued mail
 * needs nothing more.
 *
 * @param context - The context of the request.
 * @param mails - The mails of the sign-in.
 */
export function sendSignInCodeMails(context: IRequestContext, mails: IMailBatch): void {
  void mails.send().then((sent) => {
    if (!sent.isOk) context.logger.error("sign-in code mail failed", { error: sent.error });
  });
}
