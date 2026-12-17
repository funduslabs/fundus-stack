import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import type { IEndUserSessionButtonProps } from "../interfaces/IEndUserSessionButtonProps.ts";
import { userApiPathOf } from "../services/userApiPathOf.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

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
  const t = useDirectoryText();
  function handleConfirm(): void {
    act.mutate({
      method: "DELETE",
      path: `${userApiPathOf(userId)}/sessions/${session.id}`,
      done: t("credentialsSessionEnded"),
    });
  }
  return (
    <ConfirmButton
      size="sm"
      variant="danger-ghost"
      tone="danger"
      disabled={act.isPending}
      aria-label={t("credentialsEndSessionFor", {
        time: formatDateTime(i18n.language, session.attributes.lastActiveAt),
      })}
      title={t("credentialsEndSessionTitle")}
      description={t("credentialsEndSessionDescription", { name })}
      confirm={t("credentialsEndSession")}
      onConfirm={handleConfirm}
    >
      {t("credentialsEndSession")}
    </ConfirmButton>
  );
}
