/** The answer to `events.publish`. */
export interface PublishedEvent {
  /** `created` the first time, `alreadyAccepted` for a retried delivery of the same event. */
  readonly status: "created" | "alreadyAccepted";
}
