import { attemptSync } from "@fundusstack/platform-sdk/core";
import { isOwnOriginPath } from "@fundusstack/module-sdk/host";
import { authPageOf } from "./authPageOf.ts";

/**
 * Where the browser goes after the sign-in: `returnTo` when it is a path of
 * the page's own origin (the console, or the repeated `authorize` request
 * of an OAuth client), else the start page. The sign-in screen
 * itself is never a target, so a sign-in cannot loop.
 *
 * @param returnTo The `returnTo` parameter of the sign-in's address.
 * @returns The path the browser goes to.
 */
export function returnTargetOf(returnTo: string | null): string {
  if (returnTo === null || !isOwnOriginPath(returnTo)) return "/";
  // As the browser resolves it: `/sign-in/`, `/x/../sign-in` and encoded variants are the sign-in too.
  const path = attemptSync(() => decodeURIComponent(new URL(returnTo, "http://host.invalid").pathname));
  if (!path.isOk) return "/";
  return authPageOf(path.value) === "signIn" ? "/" : returnTo;
}
