import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import type { IEndAllSessionsButtonProps } from "../interfaces/IEndAllSessionsButtonProps.ts";
import { userApiPathOf } from "../services/userApiPathOf.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Ends every browser session of a user at once, after asking.
 *
 * @param props The user and the change.
 * @returns The button.
 */
export function EndAllSessionsButton({ userId, name, act }: IEndAllSessionsButtonProps): JSX.Element {
  const t = useDirectoryText();
  function handleConfirm(): void {
    act.mutate({
      method: "DELETE",
      path: `${userApiPathOf(userId)}/sessions`,
      done: t("credentialsAllEnded", { name }),
    });
  }
  return (
    <ConfirmButton
      size="sm"
      tone="danger"
      disabled={act.isPending}
      title={t("credentialsEndAllTitle", { name })}
      description={t.fixed("credentialsEndAllDescription")}
      confirm={t.fixed("credentialsEndAll")}
      onConfirm={handleConfirm}
    >
      {t.fixed("credentialsEndAll")}
    </ConfirmButton>
  );
}
