import type { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * An authorization code, as stored (only its hash).
 */
export type AuthorizationCode = typeof oauthAuthorizationCode.$inferSelect;
