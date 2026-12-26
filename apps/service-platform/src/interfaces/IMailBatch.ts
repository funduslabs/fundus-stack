import type { INewMail } from "./INewMail.ts";
import type { ITenantTransaction } from "./ITenantTransaction.ts";
import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The mails of one change, opened before its transaction (`openMailBatch`)
 * and queued in it, encrypted, for the mail service.
 */
export interface IMailBatch {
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
}
