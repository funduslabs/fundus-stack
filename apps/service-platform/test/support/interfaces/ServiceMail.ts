import type { IMail } from "@fundusstack/server-sdk/mail";

/** A mail the stand-in mail service received, checked as the contract asks, and when it arrived. */
export interface ServiceMail {
  /** The mail as `receiveMail` of `@fundusstack/server-sdk/mail` read it. */
  readonly mail: IMail;
  /** When the stand-in got it, before it answered (epoch milliseconds on its clock). */
  readonly receivedAt: number;
  /** The status the stand-in answered with; absent while the answer was held. */
  readonly status?: number;
}
