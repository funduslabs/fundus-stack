import type { InferSelectModel } from "drizzle-orm";
import type { oauthToken } from "../tables/oauthToken.ts";

/**
 * An OAuth access or refresh token, as stored (only its hash).
 */
export interface IOAuthToken extends InferSelectModel<typeof oauthToken> {}
