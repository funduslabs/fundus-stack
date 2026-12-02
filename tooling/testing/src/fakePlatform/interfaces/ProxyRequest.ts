import type { FakeRequest } from "./FakeRequest.ts";

/**
 * A request the proxy forwards to the product.
 */
export interface ProxyRequest extends FakeRequest {
  /** The path below `/api/<slug>`, without the query. */
  readonly path: string;
}
