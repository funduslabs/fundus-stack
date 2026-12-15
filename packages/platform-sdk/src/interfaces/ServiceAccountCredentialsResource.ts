import type { CreatedServiceAccountCredential } from "./CreatedServiceAccountCredential.ts";
import type { NewServiceAccountCredential } from "./NewServiceAccountCredential.ts";
import type { PageCursor } from "@fundusstack/api-client";
import type { PageSizeInput } from "./PageSizeInput.ts";
import type { PlatformPage } from "./PlatformPage.ts";
import type { RequestOptions } from "@fundusstack/api-client";
import type { ServiceAccountCredential } from "./ServiceAccountCredential.ts";
import type { ServiceAccountCredentialReference } from "./ServiceAccountCredentialReference.ts";

/** The client secrets and public keys of service accounts, `/organization/service-accounts/{id}/credentials`. */
export interface ServiceAccountCredentialsResource {
  /** `GET …/credentials`: the credentials that are not revoked, over every page; never their secrets. */
  readonly list: (serviceAccountId: string, input?: PageSizeInput) => AsyncIterable<ServiceAccountCredential>;
  /** One page of the credentials. */
  readonly page: (
    serviceAccountId: string,
    input?: PageSizeInput & PageCursor & RequestOptions,
  ) => Promise<PlatformPage<ServiceAccountCredential>>;
  /** `POST …/credentials`: a new credential; a client secret is shown this once. At most 2 are open at a time. */
  readonly create: (input: NewServiceAccountCredential) => Promise<CreatedServiceAccountCredential>;
  /** `DELETE …/credentials/{credentialId}`: revokes the credential and the access tokens it issued at once. */
  readonly revoke: (input: ServiceAccountCredentialReference) => Promise<void>;
}
