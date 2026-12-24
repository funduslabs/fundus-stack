/**
 * Headers of the client that never reach a service at its public address,
 * besides every `X-Fundus-*` and `X-Forwarded-*`: its credentials, the `Host`,
 * and the ones by which proxies and frameworks name another client address,
 * path or method than the ones the gateway checked.
 */
export const WITHHELD_HEADERS: readonly string[] = [
  "authorization",
  "cookie",
  "host",
  "cf-connecting-ip",
  "fastly-client-ip",
  "forwarded",
  "true-client-ip",
  "x-client-ip",
  "x-cluster-client-ip",
  "x-real-ip",
  "x-original-url",
  "x-rewrite-url",
  "x-http-method",
  "x-http-method-override",
  "x-method-override",
] as const;
