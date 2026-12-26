import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IMailBatch } from "../interfaces/IMailBatch.ts";
import type { IMailPartition } from "../interfaces/IMailPartition.ts";
import type { INewMail } from "../interfaces/INewMail.ts";
import type { IQueuedMailRow } from "../interfaces/IQueuedMailRow.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { insertMail } from "../repositories/insertMail.ts";
import { insertNoMail } from "../repositories/insertNoMail.ts";
import { keyRingOf } from "./keyRingOf.ts";
import { mailKeyOwnerOf } from "./mailKeyOwnerOf.ts";
import { queuedMailRowOf } from "./queuedMailRowOf.ts";

/**
 * Opens the mails of one change, before its transaction: reads the key ring
 * of the tenant, or of the installation for the operator partition, so that
 * each mail is queued encrypted in the transaction, for the worker
 * `mailDelivery` to hand to the mail service of `platform.mail.service`.
 *
 * @param partition - The tenant the mails belong to and whether it is a demo, or the operators.
 * @returns The mails of the change, or why the key ring cannot be read.
 */
export async function openMailBatch(partition: IMailPartition): Promise<IResult<IMailBatch, IRequestError>> {
  const ring = await keyRingOf(mailKeyOwnerOf(partition.id));
  return ring.isOk ? ok(queuedMailBatch(ring.value, partition)) : ring;
}

/** The mails of a change: encrypted with the key ring and queued in its transaction. */
function queuedMailBatch(keyRing: IKeyRing, partition: IMailPartition): IMailBatch {
  const write = async (
    transaction: ITenantTransaction,
    mail: INewMail,
    insert: (transaction: ITenantTransaction, row: IQueuedMailRow) => Promise<void>,
  ): Promise<IResult<void, IRequestError>> => {
    const row = queuedMailRowOf(keyRing, partition, mail);
    if (!row.isOk) return row;
    await insert(transaction, row.value);
    return ok(undefined);
  };
  return {
    add: (transaction, mail) => write(transaction, mail, insertMail),
    addNothing: (transaction, mail) => write(transaction, mail, insertNoMail),
  };
}
