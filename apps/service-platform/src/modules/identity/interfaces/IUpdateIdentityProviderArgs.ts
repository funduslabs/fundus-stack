import type { IIdentityProvidersUpdateDocument } from "./IIdentityProvidersUpdateDocument.ts";

/**
 * What `PATCH /identity-providers/{id}` asks for.
 */
export interface IUpdateIdentityProviderArgs {
  /** Id of the identity provider in the path. */
  readonly identityProviderId: string;
  /** The update document. */
  readonly document: IIdentityProvidersUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
