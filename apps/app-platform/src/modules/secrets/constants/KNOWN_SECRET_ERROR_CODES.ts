/** Error codes of the secrets API that have a text of their own (`error_<code>`). */
export const KNOWN_SECRET_ERROR_CODES = [
  "name_taken",
  "secret_in_use",
  "secret_limit_reached",
  "secret_folder_read_only",
  "secret_folder_not_empty",
  "secret_not_found",
  "secret_source_has_folders",
  "secret_source_unavailable",
  "secret_source_auth_failed",
  "secret_source_rejected",
  "grantee_unknown",
  "person_required",
] as const;
