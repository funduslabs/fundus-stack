import { toast } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { errorText } from "../../../services/errorText.ts";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { useEndSession } from "../hooks/useEndSession.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IEndSessionButtonProps } from "../interfaces/IEndSessionButtonProps.ts";

/**
 * Signs out another browser of the user, after asking.
 *
 * @param props See {@link IEndSessionButtonProps}.
 * @returns The button.
 */
export function EndSessionButton({ session }: IEndSessionButtonProps): JSX.Element {
  const t = useIdentityText();
  const { i18n } = useHost();
  const end = useEndSession();
  function handleConfirm(): void {
    end.mutate(session, {
      onSuccess: () => toast(t("sessionEnded"), { variant: "success" }),
      onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    });
  }
  return (
    <ConfirmButton
      size="sm"
      variant="danger-ghost"
      tone="danger"
      disabled={end.isPending}
      aria-label={t("endSessionFor", { time: formatDateTime(i18n.language, session.lastActiveAt) })}
      title={t("endSessionTitle")}
      description={t("endSessionDescription")}
      confirm={t("endSession")}
      onConfirm={handleConfirm}
    >
      {t("endSession")}
    </ConfirmButton>
  );
}
