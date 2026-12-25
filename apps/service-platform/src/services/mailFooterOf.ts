import type { IMailFooter } from "../interfaces/IMailFooter.ts";
import type { IMailLanguage } from "../interfaces/IMailLanguage.ts";
import type { IPrivacyNotice } from "../interfaces/IPrivacyNotice.ts";
import { MAIL_FRAME_TEXTS } from "../constants/MAIL_FRAME_TEXTS.ts";
import { fillMailText } from "./fillMailText.ts";

/**
 * What stands below a mail: that it was sent automatically and, with a
 * privacy notice, who is responsible for a demo and the link to the notice in
 * the language of the mail. Every mail gets it where it is rendered, so no
 * kind of mail can leave it out.
 *
 * @param language - The language of the mail.
 * @param notice - The privacy notice to link (`privacyNoticeOf`), if any.
 * @returns The footer.
 */
export function mailFooterOf(language: IMailLanguage, notice: IPrivacyNotice | undefined): IMailFooter {
  const texts = MAIL_FRAME_TEXTS[language];
  if (notice === undefined) return { text: texts.footer };
  const controller = notice.controller?.[language];
  return {
    text: texts.footer,
    controller: controller === undefined ? undefined : fillMailText(texts.controller, { controller }),
    privacyNotice: { label: texts.privacyNotice, url: notice.urls[language] },
  };
}
