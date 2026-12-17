/**
 * A jwt-bearer assertion a scenario signs.
 */
export interface GrantAssertionFixture {
  /** Slug of the service that signs it, which holds the test key (`wiki`). */
  readonly service: string;
  /** Alias of the user it names in `sub`. */
  readonly user: string;
  /** Alias of the tenant whose host it is sent to. */
  readonly tenant: string;
  /** The claim or property that differs from a valid assertion (`tenantId`, `issuer`, `audience`, `lifetime`). */
  readonly override?: { readonly name: string; readonly value: string };
}
