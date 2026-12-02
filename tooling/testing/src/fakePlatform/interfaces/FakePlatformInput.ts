import type { FundusManifestInput } from "@funduslabs/manifest";
import type { SpiceDbEndpoint } from "../../interfaces/SpiceDbEndpoint.ts";

/**
 * How to start the fake platform (`startFakePlatform`) for one product
 * under test.
 */
export interface FakePlatformInput {
  /**
   * The product's manifest, as it serves it as `fundus-manifest.json`: its
   * `id` is the slug, its permissions, SpiceDB fragment, event types and
   * route rules are what the fake platform enforces.
   */
  readonly manifest: FundusManifestInput;
  /** The product's client secret for the client credentials grant. */
  readonly clientSecret: string;
  /**
   * Where the proxy forwards `/api/<slug>/…` to (origin, optionally with a
   * path prefix); set later with `setProductUrl` when the product starts
   * after the fake platform.
   */
  readonly productUrl?: string;
  /**
   * A running SpiceDB of its own to use, e.g. one container for several
   * runs; without it the fake platform starts its own container and stops
   * it with `stop`. The fake platform owns it: it writes the schema at
   * start and `reset` deletes every relationship, so never pass one that
   * anything else uses.
   */
  readonly spiceDb?: SpiceDbEndpoint;
  /** Port on 127.0.0.1; a free one when absent. */
  readonly port?: number;
}
