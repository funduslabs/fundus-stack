/** Error codes that mean the session or the tenant is gone: start again rather than retry. */
export const SESSION_ENDED_CODES = ["unauthenticated", "not_found"] as const;
