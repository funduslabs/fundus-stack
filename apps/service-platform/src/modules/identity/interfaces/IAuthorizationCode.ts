import type { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * An authorization code, as stored (only its hash).
 */
export type IAuthorizationCode = typeof oauthAuthorizationCode.$inferSelect;
