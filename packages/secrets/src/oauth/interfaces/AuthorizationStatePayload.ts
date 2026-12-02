/**
 * What the encrypted `state` holds. Tenant and principal are not in it;
 * they are its associated data.
 */
export interface AuthorizationStatePayload {
  /** Random id of the authorization, for single use. */
  readonly id: string;
  /** Issuer the authorization was started at. */
  readonly iss: string;
  /** Client id. */
  readonly cid: string;
  /** Redirect URI, sent again with the code. */
  readonly ru: string;
  /** Resource indicator, if any. */
  readonly res?: string | undefined;
  /** Token endpoint the code is exchanged at. */
  readonly te: string;
  /** Whether `iss` was required when the authorization started. */
  readonly isr: boolean;
  /** PKCE code verifier. */
  readonly cv: string;
  /** Expiry, milliseconds since the epoch. */
  readonly exp: number;
  /** The product's context value. */
  readonly ctx?: string | undefined;
}
