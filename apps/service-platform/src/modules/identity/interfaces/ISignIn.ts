import type { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * A sign-in as stored.
 */
export type ISignIn = typeof identitySignIn.$inferSelect;
