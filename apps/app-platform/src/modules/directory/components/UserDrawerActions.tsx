import type { JSX } from "react";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { MANAGE_USERS } from "../constants/MANAGE_USERS.ts";
import { useUserDocument } from "../hooks/useUserDocument.ts";
import type { IPrincipalDrawerActionsProps } from "../interfaces/IPrincipalDrawerActionsProps.ts";
import { UserActions } from "./UserActions.tsx";

/**
 * The actions of a user in the drawer, for whom and when their page offers them too.
 *
 * @param props The id of the user and what happens once they are deleted.
 * @returns The buttons, or nothing.
 */
export function UserDrawerActions({ id, onDeleted }: IPrincipalDrawerActionsProps): JSX.Element | null {
  const { session } = useHost();
  const canManage = useHolds(MANAGE_USERS);
  const { data: document } = useUserDocument(id);
  if (!canManage || document === undefined) return null;
  const { managedBy, displayName } = document.data.attributes;
  if (managedBy != null) return null;
  return (
    <UserActions
      userId={id}
      document={document}
      name={displayName ?? id}
      isSelf={id === session.principal.id}
      onDeleted={onDeleted}
    />
  );
}
