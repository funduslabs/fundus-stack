import { toast } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { SECRET_SOURCES_PATH } from "../../../constants/SECRET_SOURCES_PATH.ts";
import { useDeleteSource } from "../hooks/useDeleteSource.ts";
import { useRefreshSecrets } from "../hooks/useRefreshSecrets.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISourceDialogProps } from "../interfaces/ISourceDialogProps.ts";
import { DeleteDialog } from "./DeleteDialog.tsx";

/**
 * Removes a secret source and opens the list.
 *
 * @param props The source and whether the dialog is shown.
 * @returns The dialog.
 */
export function DeleteSourceDialog({ detail, isShown, onOpenChange }: ISourceDialogProps): JSX.Element {
  const t = useSecretsText();
  const navigate = useNavigate();
  const refresh = useRefreshSecrets();
  const name = detail.source.attributes.name ?? "";
  function handleDeleted(): void {
    toast(t("sourceDeleted", { name }), { variant: "success" });
    onOpenChange(false);
    // Leaves first: the page must not read the source again that is gone.
    void navigate({ to: SECRET_SOURCES_PATH }).then(refresh);
  }
  return (
    <DeleteDialog
      isShown={isShown}
      onOpenChange={onOpenChange}
      title={t("sourceDeleteTitle", { name })}
      description={t.fixed("sourceDeleteDescription")}
      confirm={t.fixed("sourceDeleteConfirm")}
      deletion={useDeleteSource(detail)}
      onDeleted={handleDeleted}
    />
  );
}
