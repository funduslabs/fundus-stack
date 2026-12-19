import type { InferSelectModel } from "drizzle-orm";
import type { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * An authenticator app as stored.
 */
export interface IMfaFactor extends InferSelectModel<typeof identityMfaFactor> {}
