import { toast } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { SECRETS_PATH } from "../../../constants/SECRETS_PATH.ts";
import { useDeleteSecret } from "../hooks/useDeleteSecret.ts";
import { useRefreshSecrets } from "../hooks/useRefreshSecrets.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretDialogProps } from "../interfaces/ISecretDialogProps.ts";
import { folderSearchOf } from "../services/folderSearchOf.ts";
import { DeleteDialog } from "./DeleteDialog.tsx";

/**
 * Deletes a secret and opens its folder.
 *
 * @param props The secret, and whether the dialog is shown.
 * @returns The dialog.
 */
export function DeleteSecretDialog({ detail, isShown, onOpenChange }: ISecretDialogProps): JSX.Element {
  const t = useSecretsText();
  const navigate = useNavigate();
  const refresh = useRefreshSecrets();
  const { name, path } = detail;
  function handleDeleted(): void {
    toast(t("deleteSecretDone", { name }), { variant: "success" });
    onOpenChange(false);
    // Leaves first: the page must not read the secret again that is gone.
    void navigate({ to: SECRETS_PATH, search: folderSearchOf(path) }).then(refresh);
  }
  return (
    <DeleteDialog
      isShown={isShown}
      onOpenChange={onOpenChange}
      title={t("deleteSecretTitle", { name })}
      description={t.fixed("deleteSecretDescription")}
      confirm={t.fixed("deleteSecretConfirm")}
      deletion={useDeleteSecret(detail)}
      onDeleted={handleDeleted}
    />
  );
}
