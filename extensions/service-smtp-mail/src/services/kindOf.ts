import { MAIL_KINDS } from "@fundusstack/server-sdk/mail";

/**
 * The kind of a mail as a metric attribute: a kind of `MAIL_KINDS`, or
 * `other` for a kind of a later version of the contract, so that the
 * attribute stays a bounded set.
 *
 * @param kind - The kind of the mail.
 * @returns The kind, or `other`.
 */
export function kindOf(kind: string): string {
  return MAIL_KINDS.some((known) => known === kind) ? kind : "other";
}
