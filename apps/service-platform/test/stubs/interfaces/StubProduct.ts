import type { ManifestFailure } from "./ManifestFailure.ts";
import type { ProductRequest } from "./ProductRequest.ts";

/**
 * A product as the platform sees it: a server in a container that answers
 * every request with `200` (or a stream of events), records it, and whose
 * platform JWT the test verifies.
 */
export interface StubProduct {
  /** Base URL on the run's network, e.g. `https://stub-product.test.internal:8443`. */
  readonly url: string;
  /** Its published address on this machine, where the test calls it over mutual TLS. */
  readonly localUrl: string;
  /** The requests received since the last `clear`, oldest first. */
  readonly requests: () => readonly ProductRequest[];
  /** Paths of the answers the platform closed before they ended, since the last `clear`. */
  readonly closedEarly: () => readonly string[];
  /** Answers the next `count` requests to a path (without query) with `503`. */
  readonly failNext: (path: string, count: number) => Promise<void>;
  /** Lets a product's manifest fail as given from now on; without a failure it is served again. */
  readonly failManifest: (product: string, failure?: ManifestFailure) => Promise<void>;
  /** How often a product's manifest has been asked for. */
  readonly manifestReads: (product: string) => number;
  /** Answers a path (without query) with this text from now on, as a new build of a module would. */
  readonly serveModuleFile: (path: string, body: string) => Promise<void>;
  /** Forgets the recorded requests, closed answers, failures to come and files set (before each scenario). */
  readonly clear: () => Promise<void>;
  /** Stops the server. */
  readonly stop: () => Promise<void>;
}
