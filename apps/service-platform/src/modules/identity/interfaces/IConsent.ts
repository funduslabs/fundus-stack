import type { InferSelectModel } from "drizzle-orm";
import type { oauthConsent } from "../tables/oauthConsent.ts";

/**
 * A user's consent to an application, for a product or for sign-in, as stored.
 */
export interface IConsent extends InferSelectModel<typeof oauthConsent> {}
