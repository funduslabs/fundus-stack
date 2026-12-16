/** The longest the gateway uses a cached JWT: less than the 60 seconds the JWT is valid. */
export const EXCHANGE_CACHE_MS = 55_000;

/** How long a revocation refuses the cache of a credential: longer than any entry written before it lives. */
export const EXCHANGE_REVOCATION_MS = 70_000;
