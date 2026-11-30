import type { identityToken } from "../tables/identityToken.ts";

/**
 * A personal access token or API token, as stored.
 */
export type Token = typeof identityToken.$inferSelect;
