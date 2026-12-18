import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import type { IResetMfaButtonProps } from "../interfaces/IResetMfaButtonProps.ts";
import { userApiPathOf } from "../services/userApiPathOf.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Resets an authenticator app of a user who lost the device, after asking.
 *
 * @param props The user, the app and the change.
 * @returns The button.
 */
export function ResetMfaButton({ userId, name, act, factor }: IResetMfaButtonProps): JSX.Element {
  const t = useDirectoryText();
  function handleConfirm(): void {
    act.mutate({
      method: "POST",
      path: `${userApiPathOf(userId)}/mfa-factors/${factor.id}/reset`,
      done: t("credentialsResetDone", { name }),
    });
  }
  return (
    <ConfirmButton
      size="sm"
      variant="danger-ghost"
      tone="danger"
      disabled={act.isPending}
      aria-label={t("credentialsResetFor", { name: factor.attributes.name })}
      title={t("credentialsResetTitle", { name })}
      description={t("credentialsResetDescription")}
      confirm={t("credentialsReset")}
      onConfirm={handleConfirm}
    >
      {t("credentialsReset")}
    </ConfirmButton>
  );
}
