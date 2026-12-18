/** What `serviceAccounts.create` takes. */
export interface INewServiceAccount {
  /** Unique in the organisation, 1 to 120 characters. */
  readonly name: string;
  /** Up to 500 characters. */
  readonly description?: string;
  /** The id of the owning user, an active user of the organisation. */
  readonly ownerId: string;
  /** When the account is suspended (ISO 8601, in the future); never when left out. */
  readonly expiresAt?: string | null;
  /**
   * `Idempotency-Key`: send the same key again to retry the same creation
   * after a lost answer; the platform answers with the account it created.
   */
  readonly idempotencyKey?: string;
}
