import type { IConnectionRow } from "./IConnectionRow.ts";
import type { IOAuthGrantOwner } from "./IOAuthGrantOwner.ts";

/**
 * What a token ciphertext is bound to.
 */
export interface IGrantAssociatedDataOfArgs {
  /** The person. */
  readonly owner: IOAuthGrantOwner;
  /** Issuer of the token. */
  readonly issuer: string;
  /** Client the token was issued to. */
  readonly clientId: string;
  /** The product's connection row. */
  readonly associatedData: IConnectionRow;
  /** Which token: access or refresh. */
  readonly use: "oauth_access_token" | "oauth_refresh_token";
}
