import type { ProductRequest } from "./ProductRequest.ts";

/**
 * A product as the platform sees it: an HTTP server that answers every
 * request with `200`, records it and verifies its platform JWT.
 */
export interface StubProduct {
  /** Base URL, e.g. `http://127.0.0.1:41234`. */
  readonly url: string;
  /** The requests received since the last `clear`, oldest first. */
  readonly requests: () => readonly ProductRequest[];
  /** Forgets the recorded requests (before each scenario). */
  readonly clear: () => void;
  /** Stops the server. */
  readonly stop: () => Promise<void>;
}
