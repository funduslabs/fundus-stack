import type { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * One authorization of an application by a user, as stored.
 */
export type Grant = typeof oauthGrant.$inferSelect;
