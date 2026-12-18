/**
 * Which issuer a product accepts platform JWTs from: the issuer of the
 * tenant the token names (ADR G-0011 §6.2). There is no tenancy mode: every
 * tenant has its own address, and its issuer is `https://<tenant-host>/`.
 */
export interface IPlatformIssuers {
  /**
   * The issuer of the tenant with this id, `https://<tenant-host>/`, or
   * `undefined` when the installation has no such tenant. May reject when it
   * cannot find out; the token is then `unavailable`.
   */
  readonly issuerOf: (tenantId: string) => string | undefined | Promise<string | undefined>;
  /**
   * The issuer of the operator address, the only one accepted in a token
   * without `tenantId`. Without it such a token is `invalid`.
   */
  readonly operatorIssuer?: string;
}
