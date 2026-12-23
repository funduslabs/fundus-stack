import type { INewMail } from "./INewMail.ts";
import type { ITenantTransaction } from "./ITenantTransaction.ts";
import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";

/**
 * The mails of one change, opened before its transaction (`openMailBatch`):
 * with a mail service they are queued in the transaction, encrypted; without
 * one they are kept and sent over SMTP after the commit, until the SMTP
 * settings are removed.
 */
export interface IMailBatch {
  /** Whether the mails go through the queue to the mail service. */
  readonly isQueued: boolean;
  /**
   * In the transaction of the change: queues the mail, replacing a waiting one
   * of its kind and topic; an encryption that fails is an error that rolls the change back.
   */
  readonly add: (transaction: ITenantTransaction, mail: INewMail) => Promise<IResult<void, IRequestError>>;
  /**
   * In the transaction of the change: does the work of `add` but stores
   * nothing, for an address that gets no mail, so the answer takes as long.
   */
  readonly addNothing: (
    transaction: ITenantTransaction,
    mail: INewMail,
  ) => Promise<IResult<void, IRequestError>>;
  /** After the commit: sends the kept mails over SMTP, one attempt each; the error of the first that failed. */
  readonly send: () => Promise<IResult<void, unknown>>;
}
