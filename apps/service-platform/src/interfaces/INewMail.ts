import type { IMailKind } from "@fundusstack/mail";

/** A system mail to queue: who gets it, what it says, what it is about and when it expires. */
export interface INewMail {
  /** The kind of mail. */
  readonly kind: IMailKind;
  /** The address of the recipient. */
  readonly to: string;
  /** The user or operator it goes to, so it is removed with them; absent for an address without one. */
  readonly userId?: string | null;
  /** What it is about, such as the id of a sign-in or an invitation; a newer mail of the kind and topic replaces it. */
  readonly topic?: string | null;
  /** The subject. */
  readonly subject: string;
  /** The plain text; the HTML is made from it. */
  readonly text: string;
  /** When it expires: with its credential, else after `durations.mailExpiry`. */
  readonly expiresAt: Date;
}
