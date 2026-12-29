import type { IRowAction } from "@fundusstack/module-sdk/components";
import { LogOut } from "lucide-react";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import type { IUserCredentialSectionProps } from "../interfaces/IUserCredentialSectionProps.ts";
import type { IUserSessionAttributes } from "../interfaces/IUserSessionAttributes.ts";
import { userApiPathOf } from "../services/userApiPathOf.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The menu of a user's browser sessions: the user and admins end any but
 * the session of this page.
 *
 * @param props The user, what the viewer may do and what ends a session.
 * @returns The menu and the question before a session ends.
 */
export function useUserSessionRowActions({
  userId,
  name,
  canManage,
  isSelf,
  act,
}: IUserCredentialSectionProps<IUserSessionAttributes>): IRowActions<
  IResourceObject<IUserSessionAttributes>
> {
  const t = useDirectoryText();
  const { confirmation, ask, close } = useConfirmation();
  const askFor = (id: string): void =>
    ask({
      title: t.fixed("credentialsEndSessionTitle"),
      description: t("credentialsEndSessionDescription", { name }),
      confirm: t.fixed("credentialsEndSession"),
      isDanger: true,
      run: () =>
        act.mutate({
          method: "DELETE",
          path: `${userApiPathOf(userId)}/sessions/${id}`,
          done: t("credentialsSessionEnded"),
        }),
    });
  function getRowActions({ id, attributes }: IResourceObject<IUserSessionAttributes>): readonly IRowAction[] {
    if (attributes.isCurrent) return [];
    return [
      {
        id: "end",
        label: t.fixed("credentialsEndSession"),
        icon: <LogOut aria-hidden="true" />,
        variant: "danger",
        isDisabled: act.isPending,
        onSelect: () => askFor(id),
      },
    ];
  }
  return { getRowActions: canManage || isSelf ? getRowActions : undefined, confirmation, close };
}
