import type { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * An authenticator app as stored.
 */
export type IMfaFactor = typeof identityMfaFactor.$inferSelect;
