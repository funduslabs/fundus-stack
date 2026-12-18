import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { CreatedServiceAccountCredential } from "./CreatedServiceAccountCredential.ts";
import type { NewServiceAccountCredential } from "./NewServiceAccountCredential.ts";
import type { IPageCursor } from "@fundusstack/api-client";
import type { PageSizeInput } from "./PageSizeInput.ts";
import type { PlatformPage } from "./PlatformPage.ts";
import type { IRequestSettings } from "@fundusstack/api-client";
import type { ServiceAccountCredential } from "./ServiceAccountCredential.ts";
import type { ServiceAccountCredentialReference } from "./ServiceAccountCredentialReference.ts";

/** The client secrets and public keys of service accounts, `/organization/service-accounts/{serviceAccountId}/service-account-credentials`. */
export interface ServiceAccountCredentialsResource {
  /** `GET …/credentials`: the credentials that are not revoked, over every page; never their secrets. */
  readonly list: (
    serviceAccountId: string,
    input?: PageSizeInput,
  ) => AsyncIterable<IResult<ServiceAccountCredential, IApiError>>;
  /** One page of the credentials. */
  readonly page: (
    serviceAccountId: string,
    input?: PageSizeInput & IPageCursor & IRequestSettings,
  ) => Promise<IResult<PlatformPage<ServiceAccountCredential>, IApiError>>;
  /** `POST …/credentials`: a new credential; a client secret is shown this once. At most 2 are open at a time. */
  readonly create: (
    input: NewServiceAccountCredential,
  ) => Promise<IResult<CreatedServiceAccountCredential, IApiError>>;
  /** `DELETE …/credentials/{credentialId}`: revokes the credential and the access tokens it issued at once. */
  readonly revoke: (input: ServiceAccountCredentialReference) => Promise<IResult<void, IApiError>>;
}
