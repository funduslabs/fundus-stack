import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * What `GET /events` asks for.
 */
export interface OpenEventStreamInput {
  /** `types`: comma-separated event types and patterns; all when absent. */
  readonly types?: string | undefined;
  /** Whether the stream's credential is still open; identity's `isStreamCredentialOpen`, passed in by the route. */
  readonly isCredentialOpen: (context: RequestContext) => Promise<boolean>;
}
