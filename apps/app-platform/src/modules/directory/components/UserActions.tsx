import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import type { IUserActionsProps } from "../interfaces/IUserActionsProps.ts";
import { useDeleteUser } from "../hooks/useDeleteUser.ts";
import { useSetUserStatus } from "../hooks/useSetUserStatus.ts";
import { UserStatusButton } from "./UserStatusButton.tsx";

/**
 * Deactivates or reactivates a user and deletes them, each against the
 * version shown; the signed-in user cannot deactivate or delete themselves.
 *
 * @param props The user as read, its name and whether it is the viewer.
 * @returns The buttons.
 */
export function UserActions({ userId, document, name, isSelf }: IUserActionsProps): JSX.Element {
  const { i18n } = useHost();
  const setStatus = useSetUserStatus(userId, name);
  const remove = useDeleteUser(userId, name);
  const isBusy = setStatus.isPending || remove.isPending;
  function handleDelete(): void {
    remove.mutate(document.etag);
  }
  return (
    <div className="flex gap-2">
      <UserStatusButton
        document={document}
        name={name}
        isSelf={isSelf}
        isBusy={isBusy}
        setStatus={setStatus}
      />
      <ConfirmButton
        variant="danger"
        tone="danger"
        disabled={isBusy || isSelf}
        title={i18n.t("user.deleteTitle", { name })}
        description={i18n.t("user.deleteDescription")}
        confirm={i18n.t("user.delete")}
        onConfirm={handleDelete}
      >
        {i18n.t("user.delete")}
      </ConfirmButton>
    </div>
  );
}
