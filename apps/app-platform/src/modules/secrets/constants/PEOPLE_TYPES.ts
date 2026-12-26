import type { IPrincipalReference } from "@fundusstack/module-sdk/components";

/** The kinds of principals that are people, or groups of them: only they can see values. */
export const PEOPLE_TYPES = ["users", "teams"] as const satisfies readonly IPrincipalReference["type"][];
