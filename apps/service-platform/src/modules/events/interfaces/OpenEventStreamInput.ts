/**
 * What `GET /events` asks for.
 */
export interface OpenEventStreamInput {
  /** `types`: comma-separated event types and patterns; all when absent. */
  readonly types?: string | undefined;
}
