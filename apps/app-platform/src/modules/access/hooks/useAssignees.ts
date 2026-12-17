import type { Assignee, PlatformPage } from "@fundusstack/platform-sdk";
import { usePermissionAssignees, useRoleAssignees } from "@fundusstack/platform-sdk/react";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IAccessKind } from "../interfaces/IAccessKind.ts";

/**
 * Who holds a role or permission directly, page by page.
 *
 * @param kind Whether the target is a role or a permission.
 * @param targetId Its id.
 * @returns The query of the assignees.
 */
export function useAssignees(
  kind: IAccessKind,
  targetId: string,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Assignee>, string | undefined>> {
  const roleAssignees = useRoleAssignees(kind === "roles" ? targetId : undefined);
  const permissionAssignees = usePermissionAssignees(kind === "permissions" ? targetId : undefined);
  return kind === "roles" ? roleAssignees : permissionAssignees;
}
