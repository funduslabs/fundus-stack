import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IDeliverOnceArgs } from "./IDeliverOnceArgs.ts";

/**
 * The IDs of the mails this replica handed to the mail server, kept in
 * memory until each mail expires, so that a mail posted again is not sent
 * twice. It holds IDs only, never the content or an address of a mail.
 */
export interface ISentMails {
  /**
   * Delivers a mail unless its ID was sent already or is being sent: a known
   * ID is `duplicate` without a second delivery, and a request for an ID in
   * flight waits for that delivery and shares its answer.
   */
  readonly deliverOnce: (input: IDeliverOnceArgs) => Promise<IResult<"sent" | "duplicate", IRequestError>>;
  /** How many IDs are remembered now. */
  readonly size: () => number;
}
