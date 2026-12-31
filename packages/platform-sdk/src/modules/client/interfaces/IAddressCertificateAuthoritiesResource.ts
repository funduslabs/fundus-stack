import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ICreateAddressCertificateAuthorityArgs } from "./ICreateAddressCertificateAuthorityArgs.ts";
import type { IAddressCertificateAuthority } from "./IAddressCertificateAuthority.ts";
import type { IUpdateAddressCertificateAuthorityArgs } from "./IUpdateAddressCertificateAuthorityArgs.ts";
import type { IVersionedAddressCertificateAuthority } from "./IVersionedAddressCertificateAuthority.ts";

/**
 * The certificate authorities of addresses that the calling service
 * registered, `/address-certificate-authorities`: for calls of this
 * organisation to exactly the origin of an entry, whichever service makes
 * them, the proxy checks the server certificate against its authority
 * instead of the public ones, or refuses them all when the entry is blocked
 * or the product of its service disabled. Server transports with the service's own
 * credential only (client credentials); every other credential is `403`.
 */
export interface IAddressCertificateAuthoritiesResource extends IListOperations<
  ISortedListSelection<object>,
  IAddressCertificateAuthority
> {
  /** `GET /address-certificate-authorities/{id}`, with its `etag`. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedAddressCertificateAuthority, IApiError>>;
  /**
   * `POST /address-certificate-authorities`: registers an entry. An origin
   * that has one in the organisation is a `409` `conflict`, whichever
   * service registered it, an origin or certificate authority that cannot
   * be used a `422`.
   */
  readonly create: (
    input: ICreateAddressCertificateAuthorityArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedAddressCertificateAuthority, IApiError>>;
  /** `PATCH /address-certificate-authorities/{id}` with `If-Match`: changes its certificate authority, blocks or unblocks it. */
  readonly update: (
    id: string,
    input: IUpdateAddressCertificateAuthorityArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedAddressCertificateAuthority, IApiError>>;
  /** `DELETE /address-certificate-authorities/{id}` with `If-Match`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
