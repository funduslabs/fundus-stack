/**
 * A path of the manifest written without percent-encoding: only the
 * characters RFC 3986 allows unencoded in a path (`pchar` without `%`, and
 * `/`). The platform's HTTP layer decodes request paths before the proxy
 * compares them, so an encoded spelling in the manifest would never match.
 */
export const PLAIN_PATH_PATTERN: RegExp = /^[A-Za-z0-9\-._~!$&'()*+,;=:@/]*$/u;
