import type { IPrincipalReference } from "@fundusstack/module-sdk/components";

/** The kinds of principals a role or permission is given to. */
export const ASSIGNEE_TYPES: readonly IPrincipalReference["type"][] = [
  "users",
  "teams",
  "service-accounts",
] as const;
