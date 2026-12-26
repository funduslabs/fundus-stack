/** The attributes `serviceAccounts.update` changes; the others stay as they are. */
export interface IServiceAccountChanges {
  /** Unique in the organisation, 1 to 120 characters. */
  readonly name?: string;
  /** Up to 500 characters. */
  readonly description?: string;
  /** `suspended` refuses the account's tokens at once, `active` accepts them again. */
  readonly status?: "active" | "suspended";
  /** When the account is suspended (ISO 8601, in the future); `null` for never. */
  readonly expiresAt?: string | null;
}
