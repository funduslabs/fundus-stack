/** The kind of principal behind each JSON:API resource type that can hold a right. */
export const PRINCIPAL_SUBJECT_TYPES = {
  users: "user",
  teams: "team",
  "service-accounts": "service_account",
} as const;
