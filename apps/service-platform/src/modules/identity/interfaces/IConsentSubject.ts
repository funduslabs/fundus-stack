/**
 * The consents of a user, of an application, or of both.
 */
export interface IConsentSubject {
  /** Only this user's. */
  readonly userId?: string;
  /** Only this application's. */
  readonly applicationId?: string;
}
