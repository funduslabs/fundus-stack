/**
 * The answer to a client credentials grant or a token exchange
 * (`ProductCredentialResponse`).
 */
export interface IServiceToken {
  /** The signed JWT. */
  readonly access_token: string;
  /** Always `urn:ietf:params:oauth:token-type:access_token`; only a token exchange names it (RFC 8693 §2.2.1). */
  readonly issued_token_type?: "urn:ietf:params:oauth:token-type:access_token";
  /** Always `Bearer`. */
  readonly token_type: "Bearer";
  /** Lifetime in seconds. */
  readonly expires_in: number;
}
