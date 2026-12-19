import type { InferSelectModel } from "drizzle-orm";
import type { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * A sign-in as stored.
 */
export interface ISignIn extends InferSelectModel<typeof identitySignIn> {}
