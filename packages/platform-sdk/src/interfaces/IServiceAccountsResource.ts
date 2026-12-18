import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { IAssignmentChange } from "./IAssignmentChange.ts";
import type { IDirectAssignment } from "./IDirectAssignment.ts";
import type { IListOperations } from "@fundusstack/api-client";
import type { INewServiceAccount } from "./INewServiceAccount.ts";
import type { IPageCursor, IRequestSettings } from "@fundusstack/api-client";
import type { IPageSize } from "./IPageSize.ts";
import type { IPlatformPage } from "./IPlatformPage.ts";
import type { IServiceAccount } from "./IServiceAccount.ts";
import type { IServiceAccountFilter } from "./IServiceAccountFilter.ts";
import type { IServiceAccountCredentialsResource } from "./IServiceAccountCredentialsResource.ts";
import type { IServiceAccountUpdate } from "./IServiceAccountUpdate.ts";
import type { ISortedListSelection } from "@fundusstack/api-client";

/** The service accounts of the organisation, `/organization/service-accounts`. */
export interface IServiceAccountsResource extends IListOperations<
  ISortedListSelection<IServiceAccountFilter>,
  IServiceAccount
> {
  /** `GET /organization/service-accounts/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<IServiceAccount, IApiError>>;
  /** `POST /organization/service-accounts`; needs `platform.manage_service_accounts`. */
  readonly create: (input: INewServiceAccount) => Promise<IResult<IServiceAccount, IApiError>>;
  /**
   * `PATCH /organization/service-accounts/{id}` with the `ETag` of the
   * account as the caller last read it: rename, suspend, reactivate.
   */
  readonly update: (input: IServiceAccountUpdate) => Promise<IResult<IServiceAccount, IApiError>>;
  /**
   * `DELETE /organization/service-accounts/{id}` of the account as the
   * caller last read it; its credentials are revoked.
   */
  readonly delete: (serviceAccount: IServiceAccount) => Promise<IResult<void, IApiError>>;
  /** The account's client secrets and public keys. */
  readonly credentials: IServiceAccountCredentialsResource;
  /** `GET …/{id}/relationships/roles`: every role given to the account directly, read page by page. */
  readonly roles: (
    id: string,
    options?: IPageSize & IRequestSettings,
  ) => Promise<IResult<readonly IDirectAssignment[], IApiError>>;
  /** One page of the roles given to the account directly. */
  readonly rolesPage: (
    id: string,
    input?: IPageSize & IPageCursor & IRequestSettings,
  ) => Promise<IResult<IPlatformPage<IDirectAssignment>, IApiError>>;
  /** `POST …/{id}/relationships/roles`: gives roles; needs `platform.manage_access`. */
  readonly addRoles: (input: IAssignmentChange) => Promise<IResult<void, IApiError>>;
  /** `DELETE …/{id}/relationships/roles`: takes roles away. */
  readonly removeRoles: (input: IAssignmentChange) => Promise<IResult<void, IApiError>>;
  /** `GET …/{id}/relationships/permissions`: every permission given to the account directly, read page by page. */
  readonly permissions: (
    id: string,
    options?: IPageSize & IRequestSettings,
  ) => Promise<IResult<readonly IDirectAssignment[], IApiError>>;
  /** One page of the permissions given to the account directly. */
  readonly permissionsPage: (
    id: string,
    input?: IPageSize & IPageCursor & IRequestSettings,
  ) => Promise<IResult<IPlatformPage<IDirectAssignment>, IApiError>>;
  /** `POST …/{id}/relationships/permissions`: gives permissions; needs `platform.manage_access`. */
  readonly addPermissions: (input: IAssignmentChange) => Promise<IResult<void, IApiError>>;
  /** `DELETE …/{id}/relationships/permissions`: takes permissions away. */
  readonly removePermissions: (input: IAssignmentChange) => Promise<IResult<void, IApiError>>;
}
