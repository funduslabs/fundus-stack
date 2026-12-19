import type { InferSelectModel } from "drizzle-orm";
import type { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * An access token of a service account, as stored.
 */
export interface IServiceAccountToken extends InferSelectModel<typeof identityServiceAccountToken> {}
