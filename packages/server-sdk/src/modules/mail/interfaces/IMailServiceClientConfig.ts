import type { IMailServiceFetch } from "./IMailServiceFetch.ts";

/** Configuration of `createMailServiceClient`: the one mail service of the installation. */
export interface IMailServiceClientConfig {
  /**
   * The URL of the mail service that the paths of the contract are appended
   * to. HTTPS, or HTTP for an address inside the installation
   * (`isInternalAddress`); never with user info, a query or a fragment.
   */
  readonly url: string;
  /** The signing secret shared with the mail service, `whsec_` and at least 24 bytes in base64. */
  readonly secret: string;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: IMailServiceFetch | undefined;
  /** Timeout of each request, in milliseconds. Default 10 000, as the contract asks of a mail service. */
  readonly timeout?: number | undefined;
  /**
   * Whether a URL is inside the installation, so plain HTTP is allowed.
   * Default `isInternalAddress` of `@fundusstack/server-sdk/secrets`.
   */
  readonly isInternalAddress?: ((url: URL) => boolean) | undefined;
}
