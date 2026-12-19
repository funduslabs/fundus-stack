import type { IFakeRequest } from "./IFakeRequest.ts";

/**
 * A request the proxy forwards to the product.
 */
export interface IProxyRequest extends IFakeRequest {
  /** The path below `/api/<slug>`, without the query. */
  readonly path: string;
}
