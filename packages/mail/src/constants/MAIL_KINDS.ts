/**
 * The kinds of mail that version 1.0 of the contract knows. A later minor
 * version may add kinds; a mail service delivers a kind it does not know like
 * any other.
 */
export const MAIL_KINDS = ["sign-in-code", "invitation", "welcome", "deletion-reminder"] as const;
