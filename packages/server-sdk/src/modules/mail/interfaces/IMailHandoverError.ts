import type { IError } from "@fundusstack/platform-sdk/core";

/**
 * Why a mail was not handed over: `mail_refused` for good, so it is not
 * posted again, or `mail_service_unavailable`, so it is posted again later.
 */
export interface IMailHandoverError extends IError<"mail_refused" | "mail_service_unavailable"> {
  /** Seconds to wait at least before the next attempt, when the mail service named them with `Retry-After`. */
  readonly retryAfterSeconds?: number | undefined;
}
