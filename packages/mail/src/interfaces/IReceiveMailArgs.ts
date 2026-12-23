import type { IVerifyMailServiceRequestArgs } from "./IVerifyMailServiceRequestArgs.ts";

/** A received `POST /mails`, the signing secret, and the moment to compare the expiry with. */
export interface IReceiveMailArgs extends IVerifyMailServiceRequestArgs {
  /** The moment the mail is received; default now. */
  readonly now?: Date | undefined;
}
