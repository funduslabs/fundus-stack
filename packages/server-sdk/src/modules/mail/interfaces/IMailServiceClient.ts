import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IMail } from "./IMail.ts";
import type { IMailHandoverError } from "./IMailHandoverError.ts";
import type { IMailServiceStatus } from "./IMailServiceStatus.ts";

/** The client of the mail service of an installation, made by `createMailServiceClient`. */
export interface IMailServiceClient {
  /** The checked URL of the mail service, without a trailing `/`. */
  readonly url: string;
  /** Asks `GET /status` whether the mail service can accept mails and which version of the contract it speaks. */
  readonly status: () => Promise<
    IResult<
      IMailServiceStatus,
      IError<"mail_service_unavailable" | "mail_service_auth_failed" | "mail_service_rejected">
    >
  >;
  /** Posts one mail to `POST /mails`; success means the mail is handed over. */
  readonly send: (mail: IMail) => Promise<IResult<undefined, IMailHandoverError>>;
}
