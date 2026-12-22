/**
 * Whether a host matches one of the patterns of a list.
 *
 * @param host - The host name, in lower case.
 * @param patterns - Host names, or `*.` and the domain whose subdomains match.
 * @returns `true` for a match.
 */
export function isAllowedHost(host: string, patterns: readonly string[]): boolean {
  return patterns.some((pattern) =>
    pattern.startsWith("*.") ? host.endsWith(pattern.slice(1)) : host === pattern,
  );
}
