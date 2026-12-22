/** The JSON:API resource type of each kind of principal that can hold a right. */
export const PRINCIPAL_RESOURCE_TYPES = {
  user: "users",
  team: "teams",
  service_account: "service-accounts",
} as const;
