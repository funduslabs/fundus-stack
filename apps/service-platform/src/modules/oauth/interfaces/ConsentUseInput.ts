/**
 * Consents used by an authorization or a token, to record as `lastUsedAt`.
 */
export interface ConsentUseInput {
  /** The user. */
  readonly userId: string;
  /** The application. */
  readonly applicationId: string;
  /** When. */
  readonly at: Date;
}
