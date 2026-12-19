import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";

/**
 * What `GET /events` asks for.
 */
export interface IOpenEventStreamArgs {
  /** `types`: comma-separated event types and patterns; all when absent. */
  readonly types?: string | undefined;
  /** Whether the stream's credential is still open; identity's `isStreamCredentialOpen`, passed in by the route. */
  readonly isCredentialOpen: (context: IRequestContext) => Promise<boolean>;
}
