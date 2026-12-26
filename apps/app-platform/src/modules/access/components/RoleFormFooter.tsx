import { Button, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import type { IRoleFormFooterProps } from "../interfaces/IRoleFormFooterProps.ts";

/**
 * Cancel and submit of the role dialog.
 *
 * @param props Whether the role is created or renamed, whether it is being saved, and the cancel.
 * @returns The footer.
 */
export function RoleFormFooter({ mode, isPending, isEmpty, onCancel }: IRoleFormFooterProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  return (
    <DialogFooter>
      <Button type="button" onClick={onCancel}>
        {i18n.t("orgAccess.cancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={isPending} disabled={isEmpty}>
        {mode === "edit" ? i18n.t("orgAccess.save") : t("rolesCreate")}
      </Button>
    </DialogFooter>
  );
}
