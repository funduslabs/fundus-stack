import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IQueueWelcomeMailArgs } from "../interfaces/IQueueWelcomeMailArgs.ts";
import { WELCOME_MAIL_TEXTS } from "../constants/WELCOME_MAIL_TEXTS.ts";
import { fillMailText } from "../../../services/fillMailText.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * In the transaction that creates a user: queues its welcome mail, in the
 * user's language or else the organization's. There is no password; the
 * user signs in with a code mailed to the address. The link takes the
 * scheme of the public addresses (`publicScheme`). The mail goes with the
 * user and expires after `durations.mailExpiry`.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The mails of the change, the new user, and the organization's language, name and host.
 * @returns Nothing, or why the mail could not be encrypted.
 */
export async function queueWelcomeMail(
  transaction: ITenantTransaction,
  input: IQueueWelcomeMailArgs,
): Promise<IResult<void, IRequestError>> {
  const { publicScheme, durations } = usePlatformConfig();
  const language = input.user.locale ?? input.defaultLanguage;
  const texts = WELCOME_MAIL_TEXTS[language];
  const organization = input.organizationName;
  return input.mails.add(transaction, {
    kind: "welcome",
    to: input.user.email,
    userId: input.user.id,
    language,
    message: {
      subject: fillMailText(texts.subject, { organization }),
      preview: fillMailText(texts.preview, { organization }),
      heading: fillMailText(texts.heading, { organization }),
      paragraphs: [fillMailText(texts.intro, { organization }), texts.signIn],
      action: { label: texts.action, url: `${publicScheme}://${input.host}/sign-in` },
      notes: [],
    },
    expiresAt: new Date(Date.now() + durations.mailExpiry),
  });
}
