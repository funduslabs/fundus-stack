import type { UseQueryResult } from "@tanstack/react-query";
import { useOrganizationLinkage } from "../../../hooks/useOrganizationLinkage.ts";
import type { ILinkage } from "../../../interfaces/ILinkage.ts";
import type { IAccessRelationship } from "../interfaces/IAccessRelationship.ts";
import { accessPathOf } from "../services/accessPathOf.ts";

/**
 * The roles or permissions a subject holds directly, with the reach of a
 * team's assignment (`GET …/relationships/<kind>`, page by page).
 *
 * @param relationship The subject and the kind.
 * @returns The query of the linkage.
 */
export function useDirectAccess(relationship: IAccessRelationship): UseQueryResult<readonly ILinkage[]> {
  return useOrganizationLinkage(accessPathOf(relationship));
}
