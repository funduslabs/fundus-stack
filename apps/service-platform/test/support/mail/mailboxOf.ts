import { receiveMail } from "@fundusstack/server-sdk/mail";
import type { IMailMessage } from "@fundusstack/testing-sdk/environment";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";
import type { WebhookReceiver } from "../interfaces/WebhookReceiver.ts";
import { STAND_IN_MAIL_SERVICE_SECRET } from "./STAND_IN_MAIL_SERVICE_SECRET.ts";

/** The mails read from deliveries so far, so each delivery is verified once. */
const READ = new WeakMap<WebhookDelivery, IMailMessage | undefined>();

/** The ids of the mails a step has used up (`forgetMail`), which later reads skip. */
const FORGOTTEN = new Set<string>();

/**
 * Every mail to the address that a stand-in mail service of this worker took
 * (answered with success), newest first and each mail once, as the mailbox
 * of the recipient shows it. Each post is read by `receiveMail` as a mail
 * service of the contract reads it; a post outside the contract is no mail.
 * Addresses are per scenario (`mailAddressOf`), so scenarios never read
 * each other's mails.
 *
 * @param receiver - The webhook receiver that the stand-in mail services are part of.
 * @param to - The recipient address.
 * @returns The mails, newest first.
 */
export function mailboxOf(receiver: WebhookReceiver, to: string): IMailMessage[] {
  const recipient = to.toLowerCase();
  const seen = new Set<string>();
  const mails: IMailMessage[] = [];
  for (const delivery of receiver.deliveries().toReversed()) {
    const mail = mailOf(delivery);
    if (mail === undefined || mail.to[0]?.toLowerCase() !== recipient) continue;
    if (seen.has(mail.id) || FORGOTTEN.has(mail.id)) continue;
    seen.add(mail.id);
    mails.push(mail);
  }
  return mails;
}

/**
 * Leaves a mail out of every later read, as deleting it from a mailbox
 * would, so the next wait for a mail to the same address finds only newer
 * ones.
 *
 * @param id - The id of the mail.
 */
export function forgetMail(id: string): void {
  FORGOTTEN.add(id);
}

/** The mail of a delivery that a stand-in mail service took, else `undefined`. */
function mailOf(delivery: WebhookDelivery): IMailMessage | undefined {
  if (READ.has(delivery)) return READ.get(delivery);
  const isTaken =
    delivery.path.endsWith("/mail-service/mails") &&
    delivery.status !== undefined &&
    delivery.status >= 200 &&
    delivery.status < 300;
  const received = isTaken
    ? receiveMail({
        secret: STAND_IN_MAIL_SERVICE_SECRET,
        headers: delivery.headers,
        body: delivery.body,
        now: new Date(delivery.receivedAt),
      })
    : undefined;
  const mail =
    received?.isOk === true
      ? {
          id: received.value.id,
          subject: received.value.subject,
          to: [received.value.recipient.address],
          text: received.value.text,
          html: received.value.html,
        }
      : undefined;
  READ.set(delivery, mail);
  return mail;
}
