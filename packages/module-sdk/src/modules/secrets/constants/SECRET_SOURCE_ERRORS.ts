/** The error codes with which the platform says that a secret source did not give its secrets. */
export const SECRET_SOURCE_ERRORS = [
  "secret_source_unavailable",
  "secret_source_auth_failed",
  "secret_source_rejected",
] as const;
