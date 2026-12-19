import type { oauthToken } from "../tables/oauthToken.ts";

/**
 * An OAuth access or refresh token, as stored (only its hash).
 */
export type IOAuthToken = typeof oauthToken.$inferSelect;
