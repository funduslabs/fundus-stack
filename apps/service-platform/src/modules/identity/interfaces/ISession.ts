import type { InferSelectModel } from "drizzle-orm";
import type { identitySession } from "../tables/identitySession.ts";

/**
 * A session as stored.
 */
export interface ISession extends InferSelectModel<typeof identitySession> {}
