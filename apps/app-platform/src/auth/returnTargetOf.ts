import { isOwnOriginPath } from "@fundusstack/module-sdk/host";
import { AUTH_PATHS, authPageOf } from "./authPaths.ts";

/**
 * Where the browser goes after the sign-in: `returnTo` when it is a path of
 * the page's own origin (the console, or the repeated `authorize` request
 * of an OAuth client, ADR 0011), else the start page. The sign-in screen
 * itself is never a target, so a sign-in cannot loop.
 */
export function returnTargetOf(returnTo: string | null): string {
  if (returnTo === null || !isOwnOriginPath(returnTo)) return "/";
  // As the browser resolves it: `/sign-in/`, `/x/../sign-in` and encoded variants are the sign-in too.
  try {
    const { pathname } = new URL(returnTo, "http://host.invalid");
    return authPageOf(decodeURIComponent(pathname)) === "signIn" ? "/" : returnTo;
  } catch {
    return "/";
  }
}

/** The sign-in screen that returns to `target` afterwards. */
export function signInPathFor(target: string): string {
  return `${AUTH_PATHS.signIn}?${new URLSearchParams({ returnTo: target }).toString()}`;
}
