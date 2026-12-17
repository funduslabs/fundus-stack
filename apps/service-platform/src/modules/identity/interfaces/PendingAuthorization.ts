import type { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * An authorization request waiting on the consent screen, as stored.
 */
export type PendingAuthorization = typeof oauthAuthorization.$inferSelect;
