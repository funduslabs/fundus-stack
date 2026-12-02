/**
 * Input of `mintProductJwt`.
 */
export interface ProductJwtInput {
  /** The principal the JWT names. */
  readonly principalId: string;
  /** The application acting for it, `act.sub`. */
  readonly applicationId?: string;
}
