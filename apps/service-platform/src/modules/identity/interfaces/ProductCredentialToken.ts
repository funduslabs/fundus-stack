/**
 * The answer to a client credentials grant (`ProductCredentialResponse`).
 */
export interface ProductCredentialToken {
  /** The signed JWT. */
  readonly access_token: string;
  /** Always `Bearer`. */
  readonly token_type: "Bearer";
  /** Lifetime in seconds. */
  readonly expires_in: number;
}
