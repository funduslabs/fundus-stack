import type { UseQueryResult } from "@tanstack/react-query";
import { useOrganizationResource } from "../../../hooks/useOrganizationResource.ts";
import type { IEditableResource } from "../../../interfaces/IEditableResource.ts";
import type { IRoleAttributes } from "../interfaces/IRoleAttributes.ts";

/**
 * One role with its `ETag` and the linkage of its permissions (`GET /roles/{id}`),
 * which renaming, deleting and changing its permissions send as `If-Match`.
 *
 * @param roleId The id from the address.
 * @returns The query of the role.
 */
export function useRoleResource(roleId: string): UseQueryResult<IEditableResource<IRoleAttributes>> {
  return useOrganizationResource<IRoleAttributes>(`/roles/${encodeURIComponent(roleId)}`);
}
