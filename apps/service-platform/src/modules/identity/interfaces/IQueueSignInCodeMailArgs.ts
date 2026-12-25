import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import type { ISignInCodeMailArgs } from "./ISignInCodeMailArgs.ts";

/** The mail with a sign-in code to queue, and the mails and realm of the sign-in it goes to. */
export interface IQueueSignInCodeMailArgs extends Omit<ISignInCodeMailArgs, "language"> {
  /** The mails of the sign-in, opened before its transaction. */
  readonly mails: IMailBatch;
  /** Where the sign-in belongs, for the language of the mail. */
  readonly realm: ISignInRealm;
  /** Whether the mail goes out (`countSignInCode`). */
  readonly isMailed: boolean;
}
