/**
 * The one documented status that no scenario has to show (policy 06 § 6.3
 * (5)): `service-gateway` answers it in front of every operation, so service
 * tests of the rate limits prove it once for all of them.
 */
export const RATE_LIMIT_STATUS = "429";
