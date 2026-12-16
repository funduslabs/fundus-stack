import type { IMtlsRequestInit } from "./IMtlsRequestInit.ts";

/**
 * A `fetch` over mutual TLS: it presents the client certificate of an
 * identity and trusts only its authority for the server.
 */
export interface IMtlsFetch {
  /** Fetches a URL like `fetch`; a URL that is not `https:` is refused with a `TypeError`. */
  readonly fetch: (input: string | URL, init?: IMtlsRequestInit) => Promise<Response>;
  /** Closes the connections once the running requests have finished. */
  readonly close: () => Promise<void>;
}
