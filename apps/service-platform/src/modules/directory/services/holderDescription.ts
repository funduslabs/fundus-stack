import type { IAssignmentHolder } from "../interfaces/IAssignmentHolder.ts";

/** How errors name each kind of holder. */
const DESCRIPTIONS = { user: "The user", team: "The team", service_account: "The service account" } as const;

/**
 * How a `404` names a missing user, team or service account.
 */
export function holderDescription(holder: IAssignmentHolder): string {
  return DESCRIPTIONS[holder.type];
}
