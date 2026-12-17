import { savedSignIn } from "./savedSignIn.ts";

/**
 * Whether this history entry has a sign-in in progress, which a reload resumes.
 *
 * @returns Whether there is one.
 */
export function hasSavedSignIn(): boolean {
  return savedSignIn() !== undefined;
}
