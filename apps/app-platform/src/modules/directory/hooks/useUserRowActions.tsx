import type { IUser } from "@fundusstack/platform-sdk";
import type { IRowAction } from "@fundusstack/module-sdk/components";
import { Trash2, UserCheck, UserX } from "lucide-react";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import { MANAGE_USERS } from "../constants/MANAGE_USERS.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { useReadUserVersion } from "./useReadUserVersion.ts";
import { useSetUserStatus } from "./useSetUserStatus.ts";
import { useUserQuestions } from "./useUserQuestions.ts";

/**
 * The menu of the rows of the users: deactivate or reactivate and delete,
 * as on the user's page. A user a connector maintains has no menu; the
 * signed-in user cannot deactivate or delete themselves.
 *
 * @returns The menu and the question before an action.
 */
export function useUserRowActions(): IRowActions<IUser> {
  const { session } = useHost();
  const t = useDirectoryText();
  const canManage = useHolds(MANAGE_USERS);
  const { confirmation, ask, close } = useConfirmation();
  const setStatus = useSetUserStatus();
  const { askToDeactivate, askToDelete } = useUserQuestions(ask);
  const readCurrent = useReadUserVersion();
  function getRowActions(user: IUser): readonly IRowAction[] {
    if (user.managedBy != null) return [];
    const isSelf = user.id === session.principal.id;
    const reactivate: IRowAction = {
      id: "reactivate",
      label: t.fixed("userReactivate"),
      icon: <UserCheck aria-hidden="true" />,
      onSelect: () => readCurrent(user, (current) => setStatus.mutate({ ...current, status: "active" })),
    };
    const deactivate: IRowAction = {
      id: "deactivate",
      label: t.fixed("userDeactivate"),
      icon: <UserX aria-hidden="true" />,
      isDisabled: isSelf,
      onSelect: () => readCurrent(user, askToDeactivate),
    };
    return [
      user.status === "deactivated" ? reactivate : deactivate,
      {
        id: "delete",
        label: t.fixed("userDelete"),
        icon: <Trash2 aria-hidden="true" />,
        variant: "danger",
        isDisabled: isSelf,
        onSelect: () => readCurrent(user, askToDelete),
      },
    ];
  }
  return { getRowActions: canManage ? getRowActions : undefined, confirmation, close };
}
