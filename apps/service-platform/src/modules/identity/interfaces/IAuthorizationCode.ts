import type { InferSelectModel } from "drizzle-orm";
import type { oauthAuthorizationCode } from "../tables/oauthAuthorizationCode.ts";

/**
 * An authorization code, as stored (only its hash).
 */
export interface IAuthorizationCode extends InferSelectModel<typeof oauthAuthorizationCode> {}
