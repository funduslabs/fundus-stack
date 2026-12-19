import type { IFetchFunction } from "../interfaces/IFetchFunction.ts";
import type { IModuleFetchTransport } from "../interfaces/IModuleFetchTransport.ts";

/**
 * The transport of a product module in the browser:
 * `moduleFetch(usePlatform().fetch)`. The platform's `fetch` carries the
 * session, so requests go to the page's own origin without a bearer
 * token; redirects are refused like on the server.
 *
 * @param fetchFunction - The `fetch` of `usePlatform()`, which carries the session.
 * @returns The transport that sends every request through that `fetch`.
 */
export function moduleFetch(fetchFunction: IFetchFunction): IModuleFetchTransport {
  return { fetch: fetchFunction };
}
