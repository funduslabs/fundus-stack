import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import type { IEndUserSessionButtonProps } from "../interfaces/IEndUserSessionButtonProps.ts";
import { userApiPathOf } from "../hooks/userApiPathOf.ts";

/**
 * Ends one browser session of a user, after asking.
 *
 * @param props The user, the session and the change.
 * @returns The button.
 */
export function EndUserSessionButton({
  userId,
  name,
  act,
  session,
}: IEndUserSessionButtonProps): JSX.Element {
  const { i18n } = useHost();
  function handleConfirm(): void {
    act.mutate({
      method: "DELETE",
      path: `${userApiPathOf(userId)}/sessions/${session.id}`,
      done: i18n.t("credentials.sessionEnded"),
    });
  }
  return (
    <ConfirmButton
      size="sm"
      variant="danger-ghost"
      tone="danger"
      disabled={act.isPending}
      aria-label={i18n.t("credentials.endSessionFor", {
        time: formatDateTime(i18n.language, session.attributes.lastActiveAt),
      })}
      title={i18n.t("credentials.endSessionTitle")}
      description={i18n.t("credentials.endSessionDescription", { name })}
      confirm={i18n.t("credentials.endSession")}
      onConfirm={handleConfirm}
    >
      {i18n.t("credentials.endSession")}
    </ConfirmButton>
  );
}
