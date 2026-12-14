/**
 * What `verifyServiceJwt` checks a JWT against.
 */
export interface IVerifyServiceJwtArgs {
  /** The compact JWT. */
  readonly token: string;
  /** What `aud` must be. */
  readonly audience: string;
  /** The tenant the request is for; `tenantId` must name it. */
  readonly tenantId: string;
  /** The issuer of that tenant; `iss` must equal it. */
  readonly issuer: string;
  /** Origin of the request; the keys come from the table, never from there. */
  readonly origin: string;
}
