import type { InferSelectModel } from "drizzle-orm";
import type { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * An authorization request waiting on the consent screen, as stored.
 */
export interface IPendingAuthorization extends InferSelectModel<typeof oauthAuthorization> {}
