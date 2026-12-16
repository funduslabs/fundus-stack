import type { IWayOutTransportInit } from "./IWayOutTransportInit.ts";

/** The arguments of `createWayOutFetch`. */
export interface ICreateWayOutFetchArgs {
  /** The way out of `service-gateway`, e.g. `https://gateway:3001`. */
  readonly wayOutUrl: string;
  /**
   * The JWT that authenticates the service at the gateway for the tenant of
   * the call: `aud` `gateway`, from the client credentials grant with
   * `audience=gateway`. Asked for every call, so cache it.
   */
  readonly token: () => Promise<string>;
  /**
   * The `fetch` to the gateway, e.g. the one of `createMtlsFetch` when the
   * installation uses mutual TLS; the global `fetch` when absent.
   */
  readonly fetch?: (url: string, init: IWayOutTransportInit) => Promise<Response>;
}
