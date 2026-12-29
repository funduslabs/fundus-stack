import { SafeDeleteDialog } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDialogReturnFocus } from "../../../hooks/useDialogReturnFocus.ts";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { useAssignees } from "../hooks/useAssignees.ts";
import { useDeleteRole } from "../hooks/useDeleteRole.ts";
import type { IDeleteRoleDialogProps } from "../interfaces/IDeleteRoleDialogProps.ts";

/**
 * Asks before it deletes a custom role; a refusal shows in a toast. While
 * somebody holds the role, or it is not known whether anybody does, the
 * user types its name first.
 *
 * @param props The role as read, its name and whether the dialog is open.
 * @returns The question.
 */
export function DeleteRoleDialog({ version, name, open, onOpenChange }: IDeleteRoleDialogProps): JSX.Element {
  const t = useAccessText();
  const returnFocus = useDialogReturnFocus();
  const remove = useDeleteRole(name);
  const onError = useWriteErrorToast();
  const assignees = useAssignees("roles", version.id);
  const isUnassigned = assignees.data?.pages.every((page) => page.items.length === 0) ?? false;
  function handleConfirm(): void {
    remove.mutate(version, { onError });
  }
  return (
    <SafeDeleteDialog
      {...returnFocus}
      open={open && !assignees.isPending}
      onOpenChange={onOpenChange}
      title={t("rolesDeleteTitle", { name })}
      description={t.fixed(isUnassigned ? "rolesDeleteUnassigned" : "rolesDeleteDescription")}
      word={isUnassigned ? undefined : name}
      confirmLabel={t("rolesDelete")}
      onConfirm={handleConfirm}
    />
  );
}
