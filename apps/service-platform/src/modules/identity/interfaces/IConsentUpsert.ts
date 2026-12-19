/**
 * A consent to record or extend.
 */
export interface IConsentUpsert {
  /** The user. */
  readonly userId: string;
  /** The application. */
  readonly applicationId: string;
  /** The product; null for sign-in. */
  readonly product: string | null;
  /** The claims (sign-in) to add to what was agreed. */
  readonly claims: readonly string[];
  /** When. */
  readonly at: Date;
}
