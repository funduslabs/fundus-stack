/**
 * What a proxy token of the fake platform stands for.
 */
export interface IssuedToken {
  /** The principal id. */
  readonly principalId: string;
  /** The application acting for it. */
  readonly applicationId?: string;
}
