import { type IRowAction, toast } from "@fundusstack/module-sdk/components";
import { LogOut } from "lucide-react";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IOwnSession } from "../interfaces/IOwnSession.ts";
import { useEndSession } from "./useEndSession.ts";
import { useIdentityText } from "./useIdentityText.ts";

/**
 * The menu of the user's own sessions: it ends any but the session of this page.
 *
 * @returns The menu and the question before a session ends.
 */
export function useSessionRowActions(): IRowActions<IOwnSession> {
  const t = useIdentityText();
  const { i18n } = useHost();
  const { confirmation, ask, close } = useConfirmation();
  const end = useEndSession();
  const askFor = (session: IOwnSession): void =>
    ask({
      title: t.fixed("endSessionTitle"),
      description: t.fixed("endSessionDescription"),
      confirm: t.fixed("endSession"),
      isDanger: true,
      run: () =>
        end.mutate(session, {
          onSuccess: () => toast(t.fixed("sessionEnded"), { variant: "success" }),
          onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
        }),
    });
  function getRowActions(session: IOwnSession): readonly IRowAction[] {
    if (session.isCurrent) return [];
    return [
      {
        id: "end",
        label: t.fixed("endSession"),
        icon: <LogOut aria-hidden="true" />,
        variant: "danger",
        isDisabled: end.isPending,
        onSelect: () => askFor(session),
      },
    ];
  }
  return { getRowActions, confirmation, close };
}
