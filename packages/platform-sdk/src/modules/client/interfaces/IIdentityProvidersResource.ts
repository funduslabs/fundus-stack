import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ICreateIdentityProviderArgs } from "./ICreateIdentityProviderArgs.ts";
import type { IIdentityProvider } from "./IIdentityProvider.ts";
import type { IIdentityProviderFilter } from "./IIdentityProviderFilter.ts";
import type { IIdentityProviderTest } from "./IIdentityProviderTest.ts";
import type { IUpdateIdentityProviderArgs } from "./IUpdateIdentityProviderArgs.ts";
import type { IVersionedIdentityProvider } from "./IVersionedIdentityProvider.ts";

/**
 * The OIDC identity providers of the organisation, `/identity-providers`.
 * Every operation needs `platform.manage_identity_providers`; without it
 * lists are empty and single providers not found. No answer carries the
 * client secret.
 */
export interface IIdentityProvidersResource extends IListOperations<
  ISortedListSelection<IIdentityProviderFilter>,
  IIdentityProvider
> {
  /** `GET /identity-providers/{id}`, with its `etag`. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedIdentityProvider, IApiError>>;
  /** `POST /identity-providers`; `409` `conflict` when another provider has the same issuer and client id. */
  readonly create: (
    input: ICreateIdentityProviderArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedIdentityProvider, IApiError>>;
  /**
   * `PATCH /identity-providers/{id}` with `If-Match`. `409`
   * `identity_provider_required` when it disables the last active provider
   * while single sign-on is enforced.
   */
  readonly update: (
    id: string,
    input: IUpdateIdentityProviderArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedIdentityProvider, IApiError>>;
  /** `DELETE /identity-providers/{id}` with `If-Match`; `409` `identity_provider_required` as for `update`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
  /**
   * `POST /identity-providers/{id}/test`: fetches the provider's discovery
   * document and keys and answers each check; a failed check is a value,
   * not an error. Starts no sign-in and changes nothing.
   */
  readonly test: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<IIdentityProviderTest, IApiError>>;
}
