/** The answer to `events.publish`. */
export interface IPublishedEvent {
  /** `created` the first time, `alreadyAccepted` for a retried delivery of the same outbox entry. */
  readonly status: "created" | "alreadyAccepted";
  /** The id the platform assigned to the event; it is not the id in the service's outbox. */
  readonly id: string;
}
