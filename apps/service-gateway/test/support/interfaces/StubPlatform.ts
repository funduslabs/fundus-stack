import type { ISentRequest } from "@fundusstack/testing-sdk/steps";

/** The container that stands in for `service-platform` behind the gateway under test. */
export interface StubPlatform {
  /** Its URL on the run's network, the gateway's `platformUrl`. */
  readonly url: string;
  /** The requests forwarded to it since the last `clear`, oldest first. */
  readonly requests: () => readonly ISentRequest[];
  /** The exchanges the gateway asked it for since the last `clear`, oldest first. */
  readonly exchanges: () => readonly ISentRequest[];
  /** The JWTs it issued since the last `clear`, oldest first. */
  readonly issued: () => readonly string[];
  /** The requests the stub service beside it got since the last `clear`, oldest first; not the reads of its document. */
  readonly serviceRequests: () => readonly ISentRequest[];
  /** Waits until everything it received so far is in its records. */
  readonly settle: () => Promise<void>;
  /** Sets the OpenAPI document of the stub service `changing`: `published`, `withdrawn` or `unreadable`. */
  readonly changeDocument: (state: string) => Promise<void>;
  /** Forgets its records. */
  readonly clear: () => void;
  /** Stops it. */
  readonly stop: () => Promise<void>;
}
