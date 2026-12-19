import type { InferSelectModel } from "drizzle-orm";
import type { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * One authorization of an application by a user, as stored.
 */
export interface IGrant extends InferSelectModel<typeof oauthGrant> {}
