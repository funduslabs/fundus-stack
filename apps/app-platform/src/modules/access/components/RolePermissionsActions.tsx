import { Button } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRolePermissionsActionsProps } from "../interfaces/IRolePermissionsActionsProps.ts";

/**
 * Resetting and saving the permissions of a role.
 *
 * @param props The draft, whether it is being saved, and the save.
 * @returns The buttons.
 */
export function RolePermissionsActions({
  draft,
  isSaving,
  onSave,
}: IRolePermissionsActionsProps): JSX.Element {
  const { i18n } = useHost();
  function handleReset(): void {
    draft.reset();
  }
  return (
    <>
      <Button disabled={!draft.isChanged || isSaving} onClick={handleReset}>
        {i18n.t("orgAccess.roles.reset")}
      </Button>
      <Button variant="primary" disabled={!draft.isChanged} isLoading={isSaving} onClick={onSave}>
        {i18n.t("orgAccess.roles.savePermissions")}
      </Button>
    </>
  );
}
