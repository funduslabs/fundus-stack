import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import type { IResetMfaButtonProps } from "../interfaces/IResetMfaButtonProps.ts";
import { userApiPathOf } from "../hooks/userApiPathOf.ts";

/**
 * Resets an authenticator app of a user who lost the device, after asking.
 *
 * @param props The user, the app and the change.
 * @returns The button.
 */
export function ResetMfaButton({ userId, name, act, factor }: IResetMfaButtonProps): JSX.Element {
  const { i18n } = useHost();
  function handleConfirm(): void {
    act.mutate({
      method: "POST",
      path: `${userApiPathOf(userId)}/mfa/${factor.id}/reset`,
      done: i18n.t("credentials.resetDone", { name }),
    });
  }
  return (
    <ConfirmButton
      size="sm"
      variant="danger-ghost"
      tone="danger"
      disabled={act.isPending}
      aria-label={i18n.t("credentials.resetFor", { name: factor.attributes.name })}
      title={i18n.t("credentials.resetTitle", { name })}
      description={i18n.t("credentials.resetDescription")}
      confirm={i18n.t("credentials.reset")}
      onConfirm={handleConfirm}
    >
      {i18n.t("credentials.reset")}
    </ConfirmButton>
  );
}
