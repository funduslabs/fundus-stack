import type { FetchFunction } from "./FetchFunction.ts";
import type { PlatformTransport } from "./PlatformTransport.ts";

/** Input of `createTransportFetch`. */
export interface TransportFetchInput {
  /** The platform's base URL. */
  readonly platformUrl: string;
  /** Where the credential comes from. */
  readonly transport: PlatformTransport;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: FetchFunction;
  /** When given, every credential used, the retry's included, must belong to this tenant. */
  readonly tenantId?: string;
}
