import { Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import type { IUserStatusButtonProps } from "../interfaces/IUserStatusButtonProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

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
  const t = useDirectoryText();
  const version = { id: document.data.id, name, etag: document.etag };
  function handleDeactivate(): void {
    setStatus.mutate({ ...version, status: "deactivated" });
  }
  function handleReactivate(): void {
    setStatus.mutate({ ...version, status: "active" });
  }
  if (document.data.attributes.status === "deactivated") {
    return (
      <Button disabled={isBusy} onClick={handleReactivate}>
        {t.fixed("userReactivate")}
      </Button>
    );
  }
  return (
    <ConfirmButton
      disabled={isBusy || isSelf}
      title={t("userDeactivateTitle", { name })}
      description={t.fixed("userDeactivateDescription")}
      confirm={t.fixed("userDeactivate")}
      onConfirm={handleDeactivate}
    >
      {t.fixed("userDeactivate")}
    </ConfirmButton>
  );
}
