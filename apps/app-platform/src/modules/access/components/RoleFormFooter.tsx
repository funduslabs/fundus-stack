import { Button, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import type { IRoleFormFooterProps } from "../interfaces/IRoleFormFooterProps.ts";
import { SelectionSummary } from "./SelectionSummary.tsx";

/**
 * Cancel and submit of the role dialog.
 *
 * @param props Whether the role is created or renamed, whether it is being saved, how many permissions are chosen, and the cancel.
 * @returns The footer.
 */
export function RoleFormFooter({
  mode,
  isPending,
  isNameInvalid,
  permissionCount,
  onCancel,
}: IRoleFormFooterProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  return (
    <DialogFooter>
      {mode === "create" && <SelectionSummary kind="permissions" count={permissionCount} />}
      <Button type="button" onClick={onCancel}>
        {i18n.fixed("orgAccess.cancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={isPending} disabled={isNameInvalid}>
        {mode === "edit" ? i18n.fixed("orgAccess.save") : t.fixed("rolesCreate")}
      </Button>
    </DialogFooter>
  );
}
