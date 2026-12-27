import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";

/** One delivery of a mail to the mail server: nothing on success, or the answer of the contract when it failed. */
export interface IDelivery {
  /** Hands the mail to the mail server. */
  (): Promise<IResult<undefined, IRequestError>>;
}
