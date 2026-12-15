import type { FetchFunction } from "@fundusstack/api-client";
import type { ClientTransport } from "./ClientTransport.ts";

/** Input of `createTransportFetch`. */
export interface TransportFetchInput {
  /** The platform's base URL. */
  readonly platformUrl: string;
  /** Where the credential comes from. */
  readonly transport: ClientTransport;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: FetchFunction;
  /** When given, every credential used, the retry's included, must belong to this tenant. */
  readonly tenantId?: string;
}
