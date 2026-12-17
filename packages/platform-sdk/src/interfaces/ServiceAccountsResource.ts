import type { ApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { AssignmentChange } from "./AssignmentChange.ts";
import type { DirectAssignment } from "./DirectAssignment.ts";
import type { ListOperations } from "@fundusstack/api-client";
import type { NewServiceAccount } from "./NewServiceAccount.ts";
import type { PageCursor, RequestOptions } from "@fundusstack/api-client";
import type { PageSizeInput } from "./PageSizeInput.ts";
import type { PlatformPage } from "./PlatformPage.ts";
import type { ServiceAccount } from "./ServiceAccount.ts";
import type { ServiceAccountFilter } from "./ServiceAccountFilter.ts";
import type { ServiceAccountCredentialsResource } from "./ServiceAccountCredentialsResource.ts";
import type { ServiceAccountUpdate } from "./ServiceAccountUpdate.ts";
import type { SortedListInput } from "@fundusstack/api-client";

/** The service accounts of the organisation, `/organization/service-accounts`. */
export interface ServiceAccountsResource extends ListOperations<
  SortedListInput<ServiceAccountFilter>,
  ServiceAccount
> {
  /** `GET /organization/service-accounts/{id}`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<IResult<ServiceAccount, ApiError>>;
  /** `POST /organization/service-accounts`; needs `platform.manage_service_accounts`. */
  readonly create: (input: NewServiceAccount) => Promise<IResult<ServiceAccount, ApiError>>;
  /**
   * `PATCH /organization/service-accounts/{id}` with the `ETag` of the
   * account as the caller last read it: rename, suspend, reactivate.
   */
  readonly update: (input: ServiceAccountUpdate) => Promise<IResult<ServiceAccount, ApiError>>;
  /**
   * `DELETE /organization/service-accounts/{id}` of the account as the
   * caller last read it; its credentials are revoked.
   */
  readonly delete: (serviceAccount: ServiceAccount) => Promise<IResult<void, ApiError>>;
  /** The account's client secrets and public keys. */
  readonly credentials: ServiceAccountCredentialsResource;
  /** `GET …/{id}/relationships/roles`: every role given to the account directly, read page by page. */
  readonly roles: (
    id: string,
    options?: PageSizeInput & RequestOptions,
  ) => Promise<IResult<readonly DirectAssignment[], ApiError>>;
  /** One page of the roles given to the account directly. */
  readonly rolesPage: (
    id: string,
    input?: PageSizeInput & PageCursor & RequestOptions,
  ) => Promise<IResult<PlatformPage<DirectAssignment>, ApiError>>;
  /** `POST …/{id}/relationships/roles`: gives roles; needs `platform.manage_access`. */
  readonly addRoles: (input: AssignmentChange) => Promise<IResult<void, ApiError>>;
  /** `DELETE …/{id}/relationships/roles`: takes roles away. */
  readonly removeRoles: (input: AssignmentChange) => Promise<IResult<void, ApiError>>;
  /** `GET …/{id}/relationships/permissions`: every permission given to the account directly, read page by page. */
  readonly permissions: (
    id: string,
    options?: PageSizeInput & RequestOptions,
  ) => Promise<IResult<readonly DirectAssignment[], ApiError>>;
  /** One page of the permissions given to the account directly. */
  readonly permissionsPage: (
    id: string,
    input?: PageSizeInput & PageCursor & RequestOptions,
  ) => Promise<IResult<PlatformPage<DirectAssignment>, ApiError>>;
  /** `POST …/{id}/relationships/permissions`: gives permissions; needs `platform.manage_access`. */
  readonly addPermissions: (input: AssignmentChange) => Promise<IResult<void, ApiError>>;
  /** `DELETE …/{id}/relationships/permissions`: takes permissions away. */
  readonly removePermissions: (input: AssignmentChange) => Promise<IResult<void, ApiError>>;
}
