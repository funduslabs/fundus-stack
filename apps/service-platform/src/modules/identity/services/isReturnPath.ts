import { attemptSync } from "@fundusstack/platform-sdk/core";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/** Longest return path accepted. */
const MAX_LENGTH = 2048;

/**
 * Whether a path may be where the browser goes after a single sign-on, by
 * the rules the sign-in screen applies to its `returnTo`: an absolute path
 * of the tenant's own origin (one leading `/`, no `\` and no control
 * character, which the URL parser would read as another origin), and not
 * the sign-in screen itself, also not by a trailing slash, `..` or
 * encoding, so a sign-in cannot loop.
 *
 * @param path - The `returnTo` of the sign-in.
 * @returns `true` when the browser may be sent there.
 */
export function isReturnPath(path: string): boolean {
  if (path.length > MAX_LENGTH || !path.startsWith("/") || path.startsWith("//")) return false;
  for (let index = 0; index < path.length; index += 1) {
    const code = path.charCodeAt(index);
    if (code < 0x20 || code === 0x7f || code === 0x5c) return false;
  }
  const pathname = attemptSync(() => decodeURIComponent(new URL(path, "http://host.invalid").pathname));
  if (!pathname.isOk) return false;
  const signInPath = usePlatformConfig().oauth.signInPath.replace(/\/+$/u, "");
  return pathname.value.replace(/\/+$/u, "") !== signInPath;
}
