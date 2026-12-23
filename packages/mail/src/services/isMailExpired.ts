import type { IMail } from "../interfaces/IMail.ts";

/**
 * Whether a mail must no longer be sent: its `expiresAt` has come. A mail
 * service that delivers later, from a queue of its own, asks again right
 * before it sends.
 *
 * @param mail - The mail.
 * @param now - The moment to compare with; default now.
 * @returns `true` from `expiresAt` on.
 */
export function isMailExpired(mail: Pick<IMail, "expiresAt">, now: Date = new Date()): boolean {
  return Date.parse(mail.expiresAt) <= now.getTime();
}
