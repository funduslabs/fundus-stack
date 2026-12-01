import type { HttpExchange } from "./HttpExchange.ts";

/**
 * The part of a service's Cucumber world the generic steps use. A
 * service's world extends it.
 */
export interface ExchangeWorld {
  /** Every exchange of the scenario, oldest first. */
  exchanges: HttpExchange[];
  /** Values remembered by steps (ids, tokens, codes), used as `{name}` in paths and bodies. */
  values: Map<string, string>;
  /** Requests started without waiting for their answer, oldest first. */
  backgroundRequests: Promise<HttpExchange>[];
}
