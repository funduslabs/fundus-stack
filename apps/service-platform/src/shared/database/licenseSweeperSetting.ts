/**
 * The PostgreSQL setting that marks a transaction of the license sweeper,
 * the only code that reads the licenses of every tenant to find those
 * whose time ran out. Set with `SET LOCAL` semantics by
 * `withLicenseSweeperTransaction`.
 */
export const licenseSweeperSetting = "app.license_sweeper";
