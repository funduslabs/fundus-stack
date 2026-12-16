import type { IError, IResult } from "@fundusstack/core";
import type { AccessTokenOfInput } from "./AccessTokenOfInput.ts";
import type { AuthorizationRequest } from "./AuthorizationRequest.ts";
import type { AuthorizationState } from "./AuthorizationState.ts";
import type { CompleteAuthorizationInput } from "./CompleteAuthorizationInput.ts";
import type { DiscoverOAuthTargetInput } from "./DiscoverOAuthTargetInput.ts";
import type { EncryptClientSecretInput } from "./EncryptClientSecretInput.ts";
import type { GrantInput } from "./GrantInput.ts";
import type { OAuthClientCredentials } from "./OAuthClientCredentials.ts";
import type { OAuthGrant } from "./OAuthGrant.ts";
import type { OAuthTarget } from "./OAuthTarget.ts";
import type { ReadAuthorizationStateInput } from "./ReadAuthorizationStateInput.ts";
import type { ReEncryptClientSecretInput } from "./ReEncryptClientSecretInput.ts";
import type { ReEncryptGrantInput } from "./ReEncryptGrantInput.ts";
import type { RegisterOAuthClientInput } from "./RegisterOAuthClientInput.ts";
import type { RevokeGrantResult } from "./RevokeGrantResult.ts";
import type { StartAuthorizationInput } from "./StartAuthorizationInput.ts";

/**
 * Connects people to target systems with OAuth, made by
 * `createOAuthConnectionClient`. Stateless: the product stores the
 * target, the client and the grant.
 */
export interface OAuthConnectionClient {
  /** Finds the target's authorization server (RFC 9728, RFC 8414). */
  discoverOAuthTarget(input: DiscoverOAuthTargetInput): Promise<IResult<OAuthTarget, IError>>;
  /** Registers a client at the target (RFC 7591); its secret comes back encrypted. */
  registerClient(input: RegisterOAuthClientInput): Promise<IResult<OAuthClientCredentials, IError>>;
  /** The authorization URL with PKCE (S256) and a `state` bound to the person. */
  startAuthorization(input: StartAuthorizationInput): IResult<AuthorizationRequest, IError>;
  /** What a callback's `state` names, after checking it belongs to the signed-in person. */
  readAuthorizationState(input: ReadAuthorizationStateInput): IResult<AuthorizationState, IError>;
  /** Checks the callback and exchanges its code for an encrypted grant. */
  completeAuthorization(input: CompleteAuthorizationInput): Promise<IResult<OAuthGrant, IError>>;
  /** Renews the access token; store the result, it may hold a new refresh token. */
  refreshGrant(input: GrantInput): Promise<IResult<OAuthGrant, IError>>;
  /** Revokes the grant at the target (RFC 7009), when it offers revocation. */
  revokeGrant(input: GrantInput): Promise<IResult<RevokeGrantResult, IError>>;
  /** The plain access token of a grant, for a call to the target. */
  accessTokenOf(input: AccessTokenOfInput): IResult<string, IError>;
  /** A pre-registered client's secret as the encrypted `clientSecret` to store. */
  encryptClientSecret(input: EncryptClientSecretInput): IResult<{ readonly ciphertext: string }, IError>;
  /** A stored grant with its tokens under the active key; the same object when they already are. */
  reEncryptGrant(input: ReEncryptGrantInput): IResult<OAuthGrant, IError>;
  /** A stored client with its secret under the active key; the same object when there is nothing to move. */
  reEncryptClientSecret(input: ReEncryptClientSecretInput): IResult<OAuthClientCredentials, IError>;
}
