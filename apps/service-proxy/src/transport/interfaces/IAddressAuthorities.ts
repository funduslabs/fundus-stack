import type { IError, IResult } from "@fundusstack/platform-sdk/core";

/** Which certificate authorities the services of the installation registered for addresses of tenants. */
export interface IAddressAuthorities {
  /**
   * The authority (PEM) registered for exactly the origin of the URL in this
   * tenant; `undefined` when there is none and the server needs a
   * certificate of a public authority; `outbound_address_blocked` when the
   * origin is blocked in this tenant and `bad_gateway` while it is not known,
   * and the call must then not be made.
   */
  readonly authorityOf: (input: {
    readonly tenantId: string;
    readonly url: URL;
  }) => Promise<IResult<string | undefined, IError<"bad_gateway" | "outbound_address_blocked">>>;
  /** Closes the connection of the cache. */
  readonly close: () => void;
}
