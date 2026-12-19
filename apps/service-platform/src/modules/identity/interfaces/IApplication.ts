import type { InferSelectModel } from "drizzle-orm";
import type { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * An application (OAuth client) of a tenant, as stored.
 */
export interface IApplication extends InferSelectModel<typeof oauthApplication> {}
