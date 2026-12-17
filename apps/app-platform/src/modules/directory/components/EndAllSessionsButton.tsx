import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import type { IEndAllSessionsButtonProps } from "../interfaces/IEndAllSessionsButtonProps.ts";
import { userApiPathOf } from "../hooks/userApiPathOf.ts";

/**
 * Ends every browser session of a user at once, after asking.
 *
 * @param props The user and the change.
 * @returns The button.
 */
export function EndAllSessionsButton({ userId, name, act }: IEndAllSessionsButtonProps): JSX.Element {
  const { i18n } = useHost();
  function handleConfirm(): void {
    act.mutate({
      method: "DELETE",
      path: `${userApiPathOf(userId)}/sessions`,
      done: i18n.t("credentials.allEnded", { name }),
    });
  }
  return (
    <ConfirmButton
      size="sm"
      tone="danger"
      disabled={act.isPending}
      title={i18n.t("credentials.endAllTitle", { name })}
      description={i18n.t("credentials.endAllDescription")}
      confirm={i18n.t("credentials.endAll")}
      onConfirm={handleConfirm}
    >
      {i18n.t("credentials.endAll")}
    </ConfirmButton>
  );
}
