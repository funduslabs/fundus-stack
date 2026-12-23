import type { IDelivery } from "./IDelivery.ts";

/** A mail to deliver at most once by its ID, as `ISentMails.deliverOnce` takes it. */
export interface IDeliverOnceArgs {
  /** The ID of the mail. */
  readonly id: string;
  /** Until when the ID is remembered: the `expiresAt` of the mail, after which the platform posts it no more. */
  readonly expiresAt: Date;
  /** Hands the mail to the mail server. */
  readonly deliver: IDelivery;
}
