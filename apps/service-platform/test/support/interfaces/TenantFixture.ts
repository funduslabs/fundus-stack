/**
 * A tenant a scenario uses, under the alias the feature gives it.
 */
export interface TenantFixture {
  /** Id of the tenant, `ten_…`. */
  readonly id: string;
  /** The alias in the feature, e.g. `acme`. */
  readonly alias: string;
  /** The slug, unique per scenario, e.g. `acme-3f9a1c2e`. */
  readonly slug: string;
  /** The tenant host requests are sent to, e.g. `acme-3f9a1c2e.platform.test`. */
  readonly host: string;
  /** Alias of the signed-in owner, when the organization was created with one; it invites further users. */
  readonly ownerAlias?: string;
}
