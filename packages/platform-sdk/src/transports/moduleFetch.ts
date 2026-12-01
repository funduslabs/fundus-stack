import type { FetchFunction } from "../interfaces/FetchFunction.ts";
import type { ModuleFetchTransport } from "../interfaces/ModuleFetchTransport.ts";

/**
 * The transport of a product module in the browser (ADR G-0012 §11.3):
 * `moduleFetch(usePlatform().fetch)`. The platform's `fetch` carries the
 * session, so requests go to `platformUrl` as they are, without a bearer
 * token; redirects are refused like on the server.
 */
export function moduleFetch(fetchFunction: FetchFunction): ModuleFetchTransport {
  return { fetch: fetchFunction };
}
