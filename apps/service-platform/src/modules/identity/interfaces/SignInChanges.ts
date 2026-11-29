import type { NewSignIn } from "./NewSignIn.ts";

/**
 * Columns of a sign-in to change.
 */
export type SignInChanges = Partial<Omit<NewSignIn, "id" | "principalType" | "email" | "createdAt">>;
