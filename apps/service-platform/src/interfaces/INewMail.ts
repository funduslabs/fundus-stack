import type { IMailKind } from "@fundusstack/server-sdk/mail";
import type { IMailLanguage } from "./IMailLanguage.ts";
import type { IMailMessage } from "./IMailMessage.ts";

/** A system mail to queue: who gets it, in which language, what it says, what it is about and when it expires. */
export interface INewMail {
  /** The kind of mail. */
  readonly kind: IMailKind;
  /** The address of the recipient. */
  readonly to: string;
  /** The user or operator it goes to, so it is removed with them; absent for an address without one. */
  readonly userId?: string | null;
  /** What it is about, such as the id of a sign-in or an invitation; a newer mail of the kind and topic replaces it. */
  readonly topic?: string | null;
  /** The language it is written in. */
  readonly language: IMailLanguage;
  /** What it says, rendered as HTML and plain text where the mail is built (`mailContentOf`). */
  readonly message: IMailMessage;
  /** When it expires: with its credential, else after `durations.mailExpiry`. */
  readonly expiresAt: Date;
}
