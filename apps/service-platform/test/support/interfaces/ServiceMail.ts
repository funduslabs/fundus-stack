import type { IMail } from "@fundusstack/server-sdk/mail";

/** A mail the stand-in mail service received, checked as the contract asks, and when it arrived. */
export interface ServiceMail {
  /** The mail as `receiveMail` of `@fundusstack/server-sdk/mail` read it. */
  readonly mail: IMail;
  /** When it arrived (epoch milliseconds). */
  readonly receivedAt: number;
}
