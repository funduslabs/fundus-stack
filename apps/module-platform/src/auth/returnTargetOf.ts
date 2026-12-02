import { isOwnOriginPath } from "@funduslabs/module-sdk";
import { AUTH_PATHS } from "./authPaths.ts";

/**
 * Where the browser goes after the sign-in: `returnTo` when it is a path of
 * the page's own origin (the console, or the repeated `authorize` request
 * of an OAuth client, ADR 0011), else the start page. The sign-in screen
 * itself is never a target, so a sign-in cannot loop.
 */
export function returnTargetOf(returnTo: string | null): string {
  if (returnTo === null || !isOwnOriginPath(returnTo)) return "/";
  const path = returnTo.split(/[?#]/u, 1)[0] ?? "";
  return path === AUTH_PATHS.signIn ? "/" : returnTo;
}

/** The sign-in screen that returns to `target` afterwards. */
export function signInPathFor(target: string): string {
  return `${AUTH_PATHS.signIn}?${new URLSearchParams({ returnTo: target }).toString()}`;
}
