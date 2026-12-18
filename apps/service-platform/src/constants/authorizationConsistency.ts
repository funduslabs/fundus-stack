import type { IConsistency } from "@fundusstack/authz";

/**
 * Freshness of every permission check of a request. Fully consistent until
 * ZedTokens are stored with resources (ADR G-0011 §7.4.9): a check right
 * after a membership change must see it.
 */
export const authorizationConsistency: IConsistency = { kind: "full" } as const;
