import type { JsonApiResource } from "@fundusstack/server";
import type { Delegation } from "../interfaces/Delegation.ts";

/**
 * Turns a delegation into its `delegations` resource.
 */
export function toDelegationResource(delegation: Delegation): JsonApiResource {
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
