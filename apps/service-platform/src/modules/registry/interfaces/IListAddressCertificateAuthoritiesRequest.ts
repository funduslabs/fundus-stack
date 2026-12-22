import type { IListAddressCertificateAuthoritiesQuery } from "./IListAddressCertificateAuthoritiesQuery.ts";

/**
 * What `listAddressCertificateAuthoritiesHandler` reads from the request.
 */
export interface IListAddressCertificateAuthoritiesRequest {
  /** The validated query parameters. */
  readonly query: IListAddressCertificateAuthoritiesQuery;
}
