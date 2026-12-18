import type { IFetchFunction } from "./IFetchFunction.ts";

/**
 * The browser transport of a product module (ADR G-0012 §11.3): requests
 * go through `usePlatform().fetch`, which carries the session of the
 * signed-in user. The module never sees a token.
 */
export interface IModuleFetchTransport {
  /** The `fetch` of `usePlatform()`. */
  readonly fetch: IFetchFunction;
}
