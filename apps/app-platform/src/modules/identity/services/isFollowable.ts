import { attemptSync } from "@fundusstack/platform-sdk/core";
import { SCRIPT_SCHEMES } from "../constants/SCRIPT_SCHEMES.ts";

/**
 * Whether the browser may follow a decision's redirect URI: an absolute URL
 * that runs no script (native clients use loopback or private-use schemes,
 * RFC 8252, which the platform checked at registration), and the callback
 * the consent screen showed: same scheme, host and path, and every query
 * parameter of the callback unchanged (the OAuth answer adds its own).
 *
 * @param uri The redirect URI of the decision.
 * @param expected The callback the consent screen showed.
 * @returns Whether the browser may go there.
 */
export function isFollowable(uri: string, expected: string): boolean {
  const urls = attemptSync(() => [new URL(uri), new URL(expected)] as const);
  if (!urls.isOk) return false;
  const [actual, wanted] = urls.value;
  const isScript = SCRIPT_SCHEMES.some((scheme) => scheme === actual.protocol);
  const isSameQuery = [...wanted.searchParams.keys()].every(
    (name) => actual.searchParams.getAll(name).join("\n") === wanted.searchParams.getAll(name).join("\n"),
  );
  return (
    !isScript &&
    actual.protocol === wanted.protocol &&
    actual.host === wanted.host &&
    actual.pathname === wanted.pathname &&
    isSameQuery
  );
}
