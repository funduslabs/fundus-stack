import type { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * An authorization request waiting on the consent screen, as stored.
 */
export type IPendingAuthorization = typeof oauthAuthorization.$inferSelect;
