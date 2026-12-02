import type { ConnectionRow } from "./ConnectionRow.ts";
import type { OAuthGrantOwner } from "./OAuthGrantOwner.ts";

/**
 * What a token ciphertext is bound to.
 */
export interface GrantAssociatedDataInput {
  /** The person. */
  readonly owner: OAuthGrantOwner;
  /** Issuer of the token. */
  readonly issuer: string;
  /** Client the token was issued to. */
  readonly clientId: string;
  /** The product's connection row. */
  readonly associatedData: ConnectionRow;
  /** Which token: access or refresh. */
  readonly use: "oauth_access_token" | "oauth_refresh_token";
}
