import type { oauthConsent } from "../tables/oauthConsent.ts";

/**
 * A user's consent to an application, for a product or for sign-in, as stored.
 */
export type IConsent = typeof oauthConsent.$inferSelect;
