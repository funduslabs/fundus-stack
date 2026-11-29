import type { identitySession } from "../tables/identitySession.ts";

/**
 * A session as stored.
 */
export type Session = typeof identitySession.$inferSelect;
