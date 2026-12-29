/** Error codes of the organisation API that have a text of their own. */
export const KNOWN_WRITE_ERROR_CODES = [
  "permission_not_held",
  "product_not_enabled",
  "managed_externally",
  "built_in_role",
  "role_name_taken",
  "precondition_failed",
  "team_has_subteams",
  "team_cycle",
  "last_owner",
  "not_found",
  "forbidden",
  "permission_missing",
  "mail_limit_reached",
  "rate_limited",
  "unavailable",
] as const;
