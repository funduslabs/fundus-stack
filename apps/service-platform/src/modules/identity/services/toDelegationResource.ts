import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IDelegation } from "../interfaces/IDelegation.ts";

/**
 * Turns a delegation into its `delegations` resource.
 *
 * @param delegation - The delegation to present.
 * @returns The JSON:API resource.
 */
export function toDelegationResource(delegation: IDelegation): IJsonApiResource {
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
