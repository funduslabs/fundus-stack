/** Redelivering deliveries, each at most once at a time. */
export interface IRedelivery {
  /** The ids of the deliveries being redelivered. */
  readonly redelivering: ReadonlySet<string>;
  /** Delivers a delivery again, unless it is being redelivered. */
  readonly redeliver: (deliveryId: string) => Promise<void>;
}
