import { Button } from "@fundusstack/ui";
import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import type { IUserStatusButtonProps } from "../interfaces/IUserStatusButtonProps.ts";

/**
 * Deactivates an active user after asking, or reactivates a deactivated one.
 *
 * @param props The user as read and the change.
 * @returns The button.
 */
export function UserStatusButton({
  document,
  name,
  isSelf,
  isBusy,
  setStatus,
}: IUserStatusButtonProps): JSX.Element {
  const { i18n } = useHost();
  function handleDeactivate(): void {
    setStatus.mutate({ status: "deactivated", etag: document.etag });
  }
  function handleReactivate(): void {
    setStatus.mutate({ status: "active", etag: document.etag });
  }
  if (document.data.attributes.status === "deactivated") {
    return (
      <Button disabled={isBusy} onClick={handleReactivate}>
        {i18n.t("user.reactivate")}
      </Button>
    );
  }
  return (
    <ConfirmButton
      disabled={isBusy || isSelf}
      title={i18n.t("user.deactivateTitle", { name })}
      description={i18n.t("user.deactivateDescription")}
      confirm={i18n.t("user.deactivate")}
      onConfirm={handleDeactivate}
    >
      {i18n.t("user.deactivate")}
    </ConfirmButton>
  );
}
