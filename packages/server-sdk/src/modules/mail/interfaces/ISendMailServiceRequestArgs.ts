import type { IMailServiceFetch } from "./IMailServiceFetch.ts";

/** One signed request to a mail service. */
export interface ISendMailServiceRequestArgs {
  /** The full URL of the operation. */
  readonly url: string;
  /** The signing secret, `whsec_<base64>`. */
  readonly secret: string;
  /** `webhook-id`: the ID of the mail, or a new ID for `GET /status`. */
  readonly id: string;
  /** The JSON body of a `POST`; without one the request is a `GET`. */
  readonly body?: string | undefined;
  /** The `fetch` to send with. */
  readonly fetch: IMailServiceFetch;
  /** Timeout of the request, in milliseconds. */
  readonly timeout: number;
}
