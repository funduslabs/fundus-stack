/**
 * Input of `mintProductJwt`.
 */
export interface ProductJwtInput {
  /** The principal the JWT names. */
  readonly principalId: string;
  /** The application that makes the call, `client_id`. */
  readonly applicationId?: string;
}
