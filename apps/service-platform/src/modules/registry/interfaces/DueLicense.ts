/**
 * A license the sweeper found due: its trial or term ended, or its data
 * retention passed without `license.data_purge_due` yet. A type alias, so
 * it can type the rows of a raw query.
 */
export type DueLicense = {
  /** The tenant. */
  readonly tenantId: string;
  /** Id of the license, `lic_…`. */
  readonly id: string;
};
