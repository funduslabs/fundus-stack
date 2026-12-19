import { sendMail } from "../../../services/sendMail.ts";
import type { ISendWelcomeMailArgs } from "../interfaces/ISendWelcomeMailArgs.ts";

/**
 * Sends the welcome mail of a created user: there is no password; the user
 * signs in with a code mailed to the address.
 */
export async function sendWelcomeMail(input: ISendWelcomeMailArgs): Promise<void> {
  await sendMail({
    to: input.to,
    subject: `Welcome to ${input.organizationName}`,
    text: [
      `An account was created for you in ${input.organizationName} on Fundus.`,
      "",
      `Sign in with this address; you get a code by mail: https://${input.host}/sign-in`,
    ].join("\n"),
  });
}
