/**
 * The Valkey key of the codes mailed for browsers the installation does not
 * know (`rateLimits.signInCodesPerDay`), a sorted set by time.
 */
export const INSTALLATION_CODES_KEY = "fundus:sign-in-codes:installation";
