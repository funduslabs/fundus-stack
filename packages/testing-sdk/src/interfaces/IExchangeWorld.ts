import type { IHttpExchange } from "./IHttpExchange.ts";

/**
 * The part of a service's Cucumber world the generic steps use. A
 * service's world extends it.
 */
export interface IExchangeWorld {
  /** Every exchange of the scenario, oldest first. */
  readonly exchanges: readonly IHttpExchange[];
  /** Values remembered by steps (ids, tokens, codes), used as `{name}` in paths and bodies. */
  readonly values: Map<string, string>;
  /** Requests started without waiting for their answer, oldest first. */
  readonly backgroundRequests: readonly Promise<IHttpExchange>[];
  /** Adds an exchange to `exchanges`. */
  recordExchange(exchange: IHttpExchange): void;
}
