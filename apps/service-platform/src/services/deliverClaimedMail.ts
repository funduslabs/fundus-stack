import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IMailHandoverError, isMailExpired } from "@fundusstack/server-sdk/mail";
import type { IClaimedMail } from "../interfaces/IClaimedMail.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import { deleteClaimedMail } from "../repositories/deleteClaimedMail.ts";
import { rescheduleClaimedMail } from "../repositories/rescheduleClaimedMail.ts";
import { countFailedMailAttempt } from "./countFailedMailAttempt.ts";
import { countMailOutcome } from "./countMailOutcome.ts";
import { decryptMailContent } from "./decryptMailContent.ts";
import { keyRingOf } from "./keyRingOf.ts";
import { mailKeyOwnerOf } from "./mailKeyOwnerOf.ts";
import { nextMailAttemptOf } from "./nextMailAttemptOf.ts";
import { useMailServiceClient } from "../clients/useMailServiceClient.ts";

/**
 * Makes one attempt of a claimed mail: decrypts it and posts it to the mail
 * service. Handed over (`2xx`) or refused for good, the mail is deleted with
 * its content; otherwise it is tried again (`nextMailAttemptOf`) unless that
 * would come after its expiry, when it is deleted as expired. A mail that
 * cannot be decrypted is deleted; a key ring that cannot be read now is
 * tried again. Every outcome and every failed attempt is counted
 * (`countMailOutcome`, `countFailedMailAttempt`); a mail refused, expired or
 * unreadable is logged as an error. The log names the id and the kind of the
 * mail and the status of the mail service, never its content or recipient.
 *
 * @param context - The logger of the worker's round.
 * @param mail - The claimed mail.
 */
export async function deliverClaimedMail(context: IWorkContext, mail: IClaimedMail): Promise<void> {
  const client = useMailServiceClient();
  if (client === undefined) return;
  const named = { mailId: mail.id, kind: mail.kind };
  const ring = await keyRingOf(mailKeyOwnerOf(mail.tenantId));
  if (!ring.isOk) {
    context.logger.warn("mail key ring unavailable", { ...named, code: ring.error.code });
    countFailedMailAttempt(mail.kind, "key_ring_unavailable");
    return retry(context, mail, undefined);
  }
  const content = await decryptMailContent(
    { keyRing: ring.value, tenantId: mail.tenantId, id: mail.id },
    mail.content,
  );
  if (!content.isOk) {
    context.logger.error("mail unreadable, deleted", { ...named, code: content.error.code });
    countMailOutcome(mail, "unreadable");
    return deleteClaimedMail(mail);
  }
  const expiresAt = mail.expiresAt.toISOString();
  if (isMailExpired({ expiresAt })) return expire(context, mail);
  const handedOver = await client.send({
    id: mail.id,
    kind: mail.kind,
    language: mail.language,
    expiresAt,
    ...content.value,
  });
  return settle(context, mail, handedOver);
}

/** Deletes a mail the mail service took or refused for good, and tries again one it could not take now. */
async function settle(
  context: IWorkContext,
  mail: IClaimedMail,
  handedOver: IResult<undefined, IMailHandoverError>,
): Promise<void> {
  const named = { mailId: mail.id, kind: mail.kind };
  if (handedOver.isOk) {
    context.logger.info("mail handed over", { ...named, attempts: mail.attempts + 1 });
    countMailOutcome(mail, "handed_over");
    return deleteClaimedMail(mail);
  }
  const { code, cause, retryAfterSeconds } = handedOver.error;
  const status = statusOf(cause);
  if (code === "mail_refused") {
    context.logger.error("mail refused by the mail service", { ...named, status });
    countMailOutcome(mail, "refused");
    return deleteClaimedMail(mail);
  }
  context.logger.warn("mail not handed over", { ...named, attempts: mail.attempts + 1, status });
  countFailedMailAttempt(mail.kind, status ?? "unreachable");
  return retry(context, mail, retryAfterSeconds);
}

/** Tries the mail again later, or deletes it when the next attempt would come after its expiry. */
async function retry(
  context: IWorkContext,
  mail: IClaimedMail,
  retryAfterSeconds: number | undefined,
): Promise<void> {
  const nextAttemptAt = nextMailAttemptOf(mail, retryAfterSeconds, Date.now());
  if (nextAttemptAt === undefined) return expire(context, mail);
  await rescheduleClaimedMail({ mail, nextAttemptAt });
}

/** Deletes a mail that can no longer be handed over in time. */
async function expire(context: IWorkContext, mail: IClaimedMail): Promise<void> {
  context.logger.error("mail expired", { mailId: mail.id, kind: mail.kind, attempts: mail.attempts + 1 });
  countMailOutcome(mail, "expired");
  await deleteClaimedMail(mail);
}

/** The HTTP status the mail service answered, when it answered. */
function statusOf(cause: unknown): number | undefined {
  if (typeof cause !== "object" || cause === null || !("status" in cause)) return undefined;
  return typeof cause.status === "number" ? cause.status : undefined;
}
