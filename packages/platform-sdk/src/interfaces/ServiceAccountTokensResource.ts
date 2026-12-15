import type { ApiToken } from "./ApiToken.ts";
import type { ApiTokenReference } from "./ApiTokenReference.ts";
import type { CreatedApiToken } from "./CreatedApiToken.ts";
import type { NewApiToken } from "./NewApiToken.ts";
import type { PageCursor } from "@fundusstack/api-client";
import type { PageSizeInput } from "./PageSizeInput.ts";
import type { PlatformPage } from "./PlatformPage.ts";
import type { RequestOptions } from "@fundusstack/api-client";

/** The API tokens of service accounts, `/organization/service-accounts/{id}/tokens`. */
export interface ServiceAccountTokensResource {
  /** `GET …/tokens`: the tokens that are not revoked, over every page; never their secrets. */
  readonly list: (serviceAccountId: string, input?: PageSizeInput) => AsyncIterable<ApiToken>;
  /** One page of the tokens. */
  readonly page: (
    serviceAccountId: string,
    input?: PageSizeInput & PageCursor & RequestOptions,
  ) => Promise<PlatformPage<ApiToken>>;
  /** `POST …/tokens`: a new token and its secret, shown this once. */
  readonly create: (input: NewApiToken) => Promise<CreatedApiToken>;
  /** `DELETE …/tokens/{tokenId}`: revokes the token at once. */
  readonly revoke: (input: ApiTokenReference) => Promise<void>;
}
