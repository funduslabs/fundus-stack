import { attempt, err, type IResult, ok } from "@fundusstack/core";
import type { IKeyRing } from "@fundusstack/secrets";
import type { IRequestError } from "@fundusstack/server";
import type { IMailBatch } from "../interfaces/IMailBatch.ts";
import type { INewMail } from "../interfaces/INewMail.ts";
import type { IQueuedMailRow } from "../interfaces/IQueuedMailRow.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { insertMail } from "../repositories/insertMail.ts";
import { insertNoMail } from "../repositories/insertNoMail.ts";
import { keyRingOf } from "./keyRingOf.ts";
import { mailContentOf } from "./mailContentOf.ts";
import { mailKeyOwnerOf } from "./mailKeyOwnerOf.ts";
import { queuedMailRowOf } from "./queuedMailRowOf.ts";
import { sendMail } from "./sendMail.ts";
import { useMailServiceClient } from "../clients/useMailServiceClient.ts";

/**
 * Opens the mails of one change, before its transaction. With a mail service
 * (`platform.mail.service`) it reads the key ring of the tenant, or of the
 * installation for the operator partition, and queues each mail encrypted in
 * the transaction. Without one it keeps the mails and sends them over SMTP
 * after the commit, as before the queue.
 *
 * @param tenantId - The tenant the mails belong to, or the operator partition.
 * @returns The mails of the change, or why the key ring cannot be read.
 */
export async function openMailBatch(tenantId: string): Promise<IResult<IMailBatch, IRequestError>> {
  if (useMailServiceClient() === undefined) return ok(smtpMailBatch());
  const ring = await keyRingOf(mailKeyOwnerOf(tenantId));
  return ring.isOk ? ok(queuedMailBatch(ring.value)) : ring;
}

/** The mails of a change with a mail service: encrypted with the key ring and queued in its transaction. */
function queuedMailBatch(keyRing: IKeyRing): IMailBatch {
  const write = async (
    transaction: ITenantTransaction,
    mail: INewMail,
    insert: (transaction: ITenantTransaction, row: IQueuedMailRow) => Promise<void>,
  ): Promise<IResult<void, IRequestError>> => {
    const row = queuedMailRowOf(keyRing, transaction.tenantId, mail);
    if (!row.isOk) return row;
    await insert(transaction, row.value);
    return ok(undefined);
  };
  return {
    isQueued: true,
    add: (transaction, mail) => write(transaction, mail, insertMail),
    addNothing: (transaction, mail) => write(transaction, mail, insertNoMail),
    send: () => Promise.resolve(ok(undefined)),
  };
}

/** The mails of a change while the installation sends over SMTP: kept, then sent once each after the commit. */
function smtpMailBatch(): IMailBatch {
  const kept: INewMail[] = [];
  return {
    isQueued: false,
    add: (_transaction, mail) => {
      kept.push(mail);
      return Promise.resolve(ok(undefined));
    },
    addNothing: () => Promise.resolve(ok(undefined)),
    send: async () => {
      let failure: IResult<void, unknown> = ok(undefined);
      for (const mail of kept.splice(0)) {
        const { subject, html, text } = mailContentOf(mail);
        const sent = await attempt(() => sendMail({ to: mail.to, subject, html, text }));
        if (!sent.isOk && failure.isOk) failure = err(sent.error);
      }
      return failure;
    },
  };
}
