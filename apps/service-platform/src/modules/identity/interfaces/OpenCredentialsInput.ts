/**
 * The credentials of a service account created up to a moment.
 */
export interface OpenCredentialsInput {
  /** The service account. */
  readonly serviceAccountId: string;
  /** Only credentials created up to this moment. */
  readonly createdUntil: Date;
}
