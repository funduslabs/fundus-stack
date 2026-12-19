/**
 * Consents used by an authorization or a token, to record as `lastUsedAt`.
 */
export interface IRecordConsentUseArgs {
  /** The user. */
  readonly userId: string;
  /** The application. */
  readonly applicationId: string;
  /** When. */
  readonly at: Date;
}
