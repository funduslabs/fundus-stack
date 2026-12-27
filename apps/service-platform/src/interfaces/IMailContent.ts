import type { IMailAddress } from "@fundusstack/server-sdk/mail";

/** What the queue stores of a mail only encrypted: sender, recipient, subject, HTML and text. */
export interface IMailContent {
  /** The sender, from `platform.mail.from`. */
  readonly sender: IMailAddress;
  /** The recipient. */
  readonly recipient: IMailAddress;
  /** The subject. */
  readonly subject: string;
  /** The HTML. */
  readonly html: string;
  /** The plain text. */
  readonly text: string;
}
