/** What a `Given` step set for the next request of a scenario. */
export interface PendingRequest {
  /** Headers by lower-case name; `{name}` is replaced when it is sent. */
  readonly headers: Readonly<Record<string, string>>;
  /** The body, if any. */
  readonly body?: string;
}
