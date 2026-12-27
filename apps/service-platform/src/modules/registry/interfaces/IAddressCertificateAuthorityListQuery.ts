import type { IListRowsRequest } from "@fundusstack/server-sdk/http";

/**
 * One page of the certificate authorities of addresses of a service to read: order, cursor and size.
 */
export type IAddressCertificateAuthorityListQuery = { readonly service: string } & IListRowsRequest;
