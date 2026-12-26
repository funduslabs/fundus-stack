import type { IRequestError } from "@fundusstack/server-sdk/http";

/** Why a mail was not taken, with its kind when the document could be read. */
export interface IRefusedMail {
  /** The answer of the contract. */
  readonly error: IRequestError;
  /** The kind of the mail, when the request was authentic and the document valid. */
  readonly kind?: string | undefined;
}
