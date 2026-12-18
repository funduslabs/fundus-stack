import type { IFetchFunction } from "@fundusstack/api-client";
import type { ClientTransport } from "./ClientTransport.ts";

/** Input of `createTransportFetch`. */
export interface TransportFetchInput {
  /** The platform's base URL. */
  readonly platformUrl: string;
  /** The platform's address inside the installation, where server transports send every request. */
  readonly internalUrl?: string;
  /** Where the credential comes from. */
  readonly transport: ClientTransport;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: IFetchFunction;
  /** The `traceparent` of the caller's active span, sent with every request of a server transport. */
  readonly traceparent?: () => string | undefined;
  /** When given, every credential used, the retry's included, must belong to this tenant. */
  readonly tenantId?: string;
}
