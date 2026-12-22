import { comparableUrlOf } from "./comparableUrlOf.ts";

/**
 * Whether a URL is a base URL or lies below it, by whole segments of the
 * path: `https://a.example/jira/x` is within `https://a.example/jira`,
 * `https://a.example/jira2` is not.
 *
 * @param url The URL.
 * @param base The base URL.
 * @returns `true` when it does; `false` for a text that is no URL.
 */
export function isUrlWithin(url: string, base: string): boolean {
  const [inner, outer] = [comparableUrlOf(url), comparableUrlOf(base)];
  if (inner === undefined || outer === undefined) return false;
  return inner === outer || ["/", "?", "#"].some((next) => inner.startsWith(`${outer}${next}`));
}
