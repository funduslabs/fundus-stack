/**
 * Lifetime of the JWT a service gets for an invented person of a demo it
 * fills (policy § 9.7 (2)): short, so that the last one has expired before
 * the demo is handed over (`HAND_OVER_DELAY_SECONDS`).
 */
export const FILLER_JWT_SECONDS = 15;
