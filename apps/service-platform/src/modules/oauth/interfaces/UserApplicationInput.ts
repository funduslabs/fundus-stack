/**
 * One user's authorisation of one application.
 */
export interface UserApplicationInput {
  /** The user, `usr_…`. */
  readonly userId: string;
  /** The application, `app_…`. */
  readonly applicationId: string;
}
