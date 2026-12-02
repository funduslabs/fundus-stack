/** What `serviceAccounts.tokens.create` takes. */
export interface NewApiToken {
  /** The service account that holds the token. */
  readonly serviceAccountId: string;
  /** Unique among the account's tokens that are not revoked, 1 to 120 characters. */
  readonly name: string;
  /**
   * When the token stops working (ISO 8601, in the future). Left out, it
   * never expires, or after the installation's maximum lifetime.
   */
  readonly expiresAt?: string | null;
}
