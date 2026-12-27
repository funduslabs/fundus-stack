import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IAccessTokenOfArgs } from "./IAccessTokenOfArgs.ts";
import type { IAuthorizationRequest } from "./IAuthorizationRequest.ts";
import type { IAuthorizationState } from "./IAuthorizationState.ts";
import type { ICompleteAuthorizationArgs } from "./ICompleteAuthorizationArgs.ts";
import type { IDiscoverOAuthTargetArgs } from "./IDiscoverOAuthTargetArgs.ts";
import type { IEncryptClientSecretArgs } from "./IEncryptClientSecretArgs.ts";
import type { IGrantCall } from "./IGrantCall.ts";
import type { IOAuthClientCredentials } from "./IOAuthClientCredentials.ts";
import type { IOAuthGrant } from "./IOAuthGrant.ts";
import type { IOAuthTarget } from "./IOAuthTarget.ts";
import type { IReadAuthorizationState } from "./IReadAuthorizationState.ts";
import type { IReEncryptClientSecretArgs } from "./IReEncryptClientSecretArgs.ts";
import type { IReEncryptGrantArgs } from "./IReEncryptGrantArgs.ts";
import type { IRegisterClientArgs } from "./IRegisterClientArgs.ts";
import type { IRevokeGrantResult } from "./IRevokeGrantResult.ts";
import type { IStartAuthorizationArgs } from "./IStartAuthorizationArgs.ts";

/**
 * Connects people to target systems with OAuth, made by
 * `createOAuthConnectionClient`. Stateless: the product stores the
 * target, the client and the grant.
 */
export interface IOAuthConnectionClient {
  /** Finds the target's authorization server (RFC 9728, RFC 8414). */
  discoverOAuthTarget(input: IDiscoverOAuthTargetArgs): Promise<IResult<IOAuthTarget, IError>>;
  /** Registers a client at the target (RFC 7591); its secret comes back encrypted. */
  registerClient(input: IRegisterClientArgs): Promise<IResult<IOAuthClientCredentials, IError>>;
  /** The authorization URL with PKCE (S256) and a `state` bound to the person. */
  startAuthorization(input: IStartAuthorizationArgs): IResult<IAuthorizationRequest, IError>;
  /** What a callback's `state` names, after checking it belongs to the signed-in person. */
  readAuthorizationState(input: IReadAuthorizationState): IResult<IAuthorizationState, IError>;
  /** Checks the callback and exchanges its code for an encrypted grant. */
  completeAuthorization(input: ICompleteAuthorizationArgs): Promise<IResult<IOAuthGrant, IError>>;
  /** Renews the access token; store the result, it may hold a new refresh token. */
  refreshGrant(input: IGrantCall): Promise<IResult<IOAuthGrant, IError>>;
  /** Revokes the grant at the target (RFC 7009), when it offers revocation. */
  revokeGrant(input: IGrantCall): Promise<IResult<IRevokeGrantResult, IError>>;
  /** The plain access token of a grant, for a call to the target. */
  accessTokenOf(input: IAccessTokenOfArgs): IResult<string, IError>;
  /** A pre-registered client's secret as the encrypted `clientSecret` to store. */
  encryptClientSecret(input: IEncryptClientSecretArgs): IResult<{ readonly ciphertext: string }, IError>;
  /** A stored grant with its tokens under the active key; the same object when they already are. */
  reEncryptGrant(input: IReEncryptGrantArgs): IResult<IOAuthGrant, IError>;
  /** A stored client with its secret under the active key; the same object when there is nothing to move. */
  reEncryptClientSecret(input: IReEncryptClientSecretArgs): IResult<IOAuthClientCredentials, IError>;
}
