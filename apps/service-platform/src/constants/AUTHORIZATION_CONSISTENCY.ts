import type { IConsistency } from "@fundusstack/server-sdk/spicedb";

/**
 * Freshness of the checks that no stored ZedToken covers: tenant-wide
 * permissions, operators, delegations and lists. They depend on memberships
 * and roles, and a check right after a membership change must see it. A
 * check of one resource uses its stored token (`resourceConsistencyOf`).
 */
export const AUTHORIZATION_CONSISTENCY: IConsistency = { kind: "full" } as const;
