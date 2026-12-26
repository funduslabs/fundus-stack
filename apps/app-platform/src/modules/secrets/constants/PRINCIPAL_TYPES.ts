import type { IPrincipalReference } from "@fundusstack/module-sdk/components";

/** The kinds of principals a right on a folder can be given to. */
export const PRINCIPAL_TYPES = [
  "users",
  "teams",
  "service-accounts",
] as const satisfies readonly IPrincipalReference["type"][];
