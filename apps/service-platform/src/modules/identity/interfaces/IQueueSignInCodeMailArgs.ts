import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { ISignInCodeMailArgs } from "./ISignInCodeMailArgs.ts";

/** The mail with a sign-in code to queue, and the mails of the sign-in it goes to. */
export interface IQueueSignInCodeMailArgs extends ISignInCodeMailArgs {
  /** The mails of the sign-in, opened before its transaction. */
  readonly mails: IMailBatch;
}
