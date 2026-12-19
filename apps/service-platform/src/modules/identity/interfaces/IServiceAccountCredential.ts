import type { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * A client secret or public key of a service account, as stored.
 */
export type IServiceAccountCredential = typeof identityServiceAccountCredential.$inferSelect;
