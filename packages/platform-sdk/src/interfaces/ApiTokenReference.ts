/** One token of one service account. */
export interface ApiTokenReference {
  /** The service account that holds the token. */
  readonly serviceAccountId: string;
  /** The token. */
  readonly tokenId: string;
}
