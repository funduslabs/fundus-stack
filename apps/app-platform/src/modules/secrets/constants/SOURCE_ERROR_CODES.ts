/** The errors that say that a secret source did not answer as it should, not the platform. */
export const SOURCE_ERROR_CODES = [
  "secret_source_unavailable",
  "secret_source_auth_failed",
  "secret_source_rejected",
] as const;
