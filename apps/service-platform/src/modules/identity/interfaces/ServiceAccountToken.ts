import type { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * An access token of a service account, as stored.
 */
export type ServiceAccountToken = typeof identityServiceAccountToken.$inferSelect;
