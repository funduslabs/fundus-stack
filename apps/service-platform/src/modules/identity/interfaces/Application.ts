import type { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * An application (OAuth client) of a tenant, as stored.
 */
export type Application = typeof oauthApplication.$inferSelect;
