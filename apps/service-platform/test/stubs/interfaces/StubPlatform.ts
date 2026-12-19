import type { ISentRequest } from "@fundusstack/testing";

/** A server that stands in for `service-platform` behind a gateway of its own. */
export interface StubPlatform {
  /** Its base URL. */
  readonly url: string;
  /** The requests forwarded to it, oldest first. */
  readonly requests: readonly ISentRequest[];
  /** The exchanges the gateway asked it for, oldest first. */
  readonly exchanges: readonly ISentRequest[];
  /** The JWTs it issued. */
  readonly issued: readonly string[];
  /** Stops it. */
  readonly close: () => Promise<void>;
}
