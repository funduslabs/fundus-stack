import type { IFetchFunction } from "../../api/interfaces/IFetchFunction.ts";
import type { IClientTransport } from "./IClientTransport.ts";

/** Input of `createTransportFetch`. */
export interface ICreateTransportFetchArgs {
  /** The platform's base URL. */
  readonly platformUrl: string;
  /** The URL of the domain the demos are below, whose direct subdomains are tenants too. */
  readonly demoPlatformUrl?: string;
  /** The platform's address inside the installation, where server transports send every request. */
  readonly internalUrl?: string;
  /** Where the credential comes from. */
  readonly transport: IClientTransport;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: IFetchFunction;
  /** The `traceparent` of the caller's active span, sent with every request of a server transport. */
  readonly traceparent?: () => string | undefined;
  /** When given, every credential used, the retry's included, must belong to this tenant. */
  readonly tenantId?: string;
}
