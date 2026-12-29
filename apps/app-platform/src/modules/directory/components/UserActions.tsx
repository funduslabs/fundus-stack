import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import type { IUserActionsProps } from "../interfaces/IUserActionsProps.ts";
import { useDeleteUser } from "../hooks/useDeleteUser.ts";
import { useSetUserStatus } from "../hooks/useSetUserStatus.ts";
import { UserStatusButton } from "./UserStatusButton.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Deactivates or reactivates a user and deletes them, each against the
 * version shown; the signed-in user cannot deactivate or delete themselves.
 *
 * @param props The user as read, its name and whether it is the viewer.
 * @returns The buttons.
 */
export function UserActions({ userId, document, name, isSelf, onDeleted }: IUserActionsProps): JSX.Element {
  const t = useDirectoryText();
  const setStatus = useSetUserStatus();
  const remove = useDeleteUser(onDeleted);
  const isBusy = setStatus.isPending || remove.isPending;
  function handleDelete(): void {
    remove.mutate({ id: userId, name, etag: document.etag });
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
        title={t("userDeleteTitle", { name })}
        description={t.fixed("userDeleteDescription")}
        confirm={t.fixed("userDelete")}
        onConfirm={handleDelete}
      >
        {t.fixed("userDelete")}
      </ConfirmButton>
    </div>
  );
}
