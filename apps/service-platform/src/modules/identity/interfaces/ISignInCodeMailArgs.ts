import type { IMailLanguage } from "../../../interfaces/IMailLanguage.ts";

/**
 * The mail with a sign-in code.
 */
export interface ISignInCodeMailArgs {
  /** The address signing in. */
  readonly to: string;
  /** The language of the one signing in (`signInMailLanguageOf`). */
  readonly language: IMailLanguage;
  /** The 6-digit code. */
  readonly code: string;
  /** The sign-in; a newer code of it replaces a waiting mail. */
  readonly signInId: string;
  /** The user or operator signing in, or null for an address that cannot sign in. */
  readonly subjectId: string | null;
  /** When the code stops working, and the mail with it. */
  readonly expiresAt: Date;
}
