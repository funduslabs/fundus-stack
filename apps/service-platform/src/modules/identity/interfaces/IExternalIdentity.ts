import type { InferSelectModel } from "drizzle-orm";
import type { identityExternalIdentity } from "../tables/identityExternalIdentity.ts";

/**
 * The link of a user to an account at an identity provider, as stored.
 */
export interface IExternalIdentity extends InferSelectModel<typeof identityExternalIdentity> {}
