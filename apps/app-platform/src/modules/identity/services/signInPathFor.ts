import { AUTH_PATHS } from "../constants/AUTH_PATHS.ts";

/**
 * The sign-in screen that returns to `target` afterwards.
 *
 * @param target The path to return to, with query and fragment.
 * @returns The path of the sign-in.
 */
export function signInPathFor(target: string): string {
  return `${AUTH_PATHS.signIn}?${new URLSearchParams({ returnTo: target }).toString()}`;
}
