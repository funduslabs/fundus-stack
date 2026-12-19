import type { INewSignIn } from "./INewSignIn.ts";

/**
 * Columns of a sign-in to change.
 */
export type ISignInChanges = Partial<Omit<INewSignIn, "id" | "principalType" | "email" | "createdAt">>;
