import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ICreatedServiceAccountCredential } from "./ICreatedServiceAccountCredential.ts";
import type { INewServiceAccountCredential } from "./INewServiceAccountCredential.ts";
import type { IPageCursor } from "../../api/interfaces/IPageCursor.ts";
import type { IPageSize } from "./IPageSize.ts";
import type { IPlatformPage } from "./IPlatformPage.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { IServiceAccountCredential } from "./IServiceAccountCredential.ts";
import type { IServiceAccountCredentialReference } from "./IServiceAccountCredentialReference.ts";

/** The client secrets and public keys of service accounts, `/organization/service-accounts/{serviceAccountId}/service-account-credentials`. */
export interface IServiceAccountCredentialsResource {
  /** `GET …/credentials`: the credentials that are not revoked, over every page; never their secrets. */
  readonly list: (
    serviceAccountId: string,
    input?: IPageSize,
  ) => AsyncIterable<IResult<IServiceAccountCredential, IApiError>>;
  /** One page of the credentials. */
  readonly page: (
    serviceAccountId: string,
    input?: IPageSize & IPageCursor & IRequestSettings,
  ) => Promise<IResult<IPlatformPage<IServiceAccountCredential>, IApiError>>;
  /** `POST …/credentials`: a new credential; a client secret is shown this once. At most 2 are open at a time. */
  readonly create: (
    input: INewServiceAccountCredential,
  ) => Promise<IResult<ICreatedServiceAccountCredential, IApiError>>;
  /** `DELETE …/credentials/{credentialId}`: revokes the credential and the access tokens it issued at once. */
  readonly revoke: (input: IServiceAccountCredentialReference) => Promise<IResult<void, IApiError>>;
}
