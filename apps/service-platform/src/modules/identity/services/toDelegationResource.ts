import type { IJsonApiResource } from "@fundusstack/server";
import type { Delegation } from "../interfaces/Delegation.ts";

/**
 * Turns a delegation into its `delegations` resource.
 */
export function toDelegationResource(delegation: Delegation): IJsonApiResource {
  return {
    type: "delegations",
    id: delegation.id,
    attributes: {
      service: delegation.service,
      receivers: [...delegation.receivers],
      expiresAt: delegation.expiresAt.toISOString(),
      createdAt: delegation.createdAt.toISOString(),
    },
  };
}
