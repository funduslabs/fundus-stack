/** What the error codes of the platform about a secret source mean: it does not answer, or it refuses the platform. */
export const SECRET_SOURCE_PROBLEMS = {
  secret_source_unavailable: "unavailable",
  secret_source_auth_failed: "refused",
  secret_source_rejected: "refused",
} as const;
