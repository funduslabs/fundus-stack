/**
 * What `verifyServiceJwt` checks a JWT against.
 */
export interface IVerifyServiceJwtArgs {
  /** The compact JWT. */
  readonly token: string;
  /** What `aud` must be. */
  readonly audience: string;
  /** The tenant the request is for; `tenantId` must name it. Without one, the JWT must name no tenant (an operator's). */
  readonly tenantId: string | undefined;
  /** The issuer of that tenant, or of the operator address; `iss` must equal it. */
  readonly issuer: string;
  /** Origin of the request; the keys come from the table, never from there. */
  readonly origin: string;
}
