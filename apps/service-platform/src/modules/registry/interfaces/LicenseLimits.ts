/**
 * Limits of a license: `seats` and product-specific keys, reported and not enforced.
 */
export type LicenseLimits = Readonly<Record<string, number | string | boolean | null>>;
