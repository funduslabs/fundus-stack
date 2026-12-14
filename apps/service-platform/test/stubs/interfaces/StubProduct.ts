import type { ManifestFailure } from "./ManifestFailure.ts";
import type { ProductRequest } from "./ProductRequest.ts";

/**
 * A product as the platform sees it: an HTTP server that answers every
 * request with `200` (or a stream of events), records it and verifies its platform JWT.
 */
export interface StubProduct {
  /** Base URL, e.g. `http://127.0.0.1:41234`. */
  readonly url: string;
  /** The requests received since the last `clear`, oldest first. */
  readonly requests: () => readonly ProductRequest[];
  /** Paths of the answers the platform closed before they ended, since the last `clear`. */
  readonly closedEarly: () => readonly string[];
  /** Answers the next `count` requests to a path (without query) with `503`. */
  readonly failNext: (path: string, count: number) => void;
  /** Lets a product's manifest fail as given from now on; without a failure it is served again. */
  readonly failManifest: (product: string, failure?: ManifestFailure) => void;
  /** How often a product's manifest has been asked for. */
  readonly manifestReads: (product: string) => number;
  /** Forgets the recorded requests, closed answers and failures to come (before each scenario). */
  readonly clear: () => void;
  /** Stops the server. */
  readonly stop: () => Promise<void>;
}
