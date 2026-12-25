import type { IInvitationMailArgs } from "../interfaces/IInvitationMailArgs.ts";
import type { INewMail } from "../interfaces/INewMail.ts";
import { INVITATION_MAIL_TEXTS } from "../constants/INVITATION_MAIL_TEXTS.ts";
import { fillMailText } from "./fillMailText.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/** Milliseconds of a day. */
const DAY_MS = 86_400_000;

/**
 * The invitation mail with the button that accepts it, in the default
 * language of the organization, as the invited person has chosen none yet:
 * about the invitation, so a mail with a newer link replaces it, and
 * expiring with the invitation. The token is in the fragment, so it never
 * reaches a server log. The link takes the scheme of the public addresses
 * (`publicScheme`), like every issuer. In a demo it also says where the
 * address came from and what it is used for.
 *
 * @param input - The recipient, the language, the organization's name and host, the token, the invitation and its expiry.
 * @returns The mail to queue.
 */
export function invitationMailOf(input: IInvitationMailArgs): INewMail {
  const { publicScheme } = usePlatformConfig();
  const texts = INVITATION_MAIL_TEXTS[input.language];
  const organization = input.organizationName;
  const days = Math.max(1, Math.round((input.expiresAt.getTime() - Date.now()) / DAY_MS));
  return {
    kind: "invitation",
    to: input.to,
    topic: input.invitationId,
    language: input.language,
    message: {
      subject: fillMailText(texts.subject, { organization }),
      preview: fillMailText(texts.preview, { organization }),
      heading: fillMailText(texts.heading, { organization }),
      paragraphs: [fillMailText(texts.intro, { organization })],
      action: {
        label: texts.action,
        url: `${publicScheme}://${input.host}/invitations/accept#token=${input.token}`,
      },
      notes: [days === 1 ? texts.validityOneDay : fillMailText(texts.validity, { days }), texts.unexpected],
      addressSource: fillMailText(texts.addressSource, { organization }),
    },
    expiresAt: input.expiresAt,
  };
}
