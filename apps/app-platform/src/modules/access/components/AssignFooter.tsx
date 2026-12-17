import { Button, DialogFooter } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IAssignFooterProps } from "../interfaces/IAssignFooterProps.ts";

/**
 * Cancel and submit of an assignment dialog.
 *
 * @param props Whether it is being sent, whether anything is chosen, and the cancel.
 * @returns The footer.
 */
export function AssignFooter({ isPending, isEmpty, onCancel }: IAssignFooterProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <DialogFooter>
      <Button type="button" onClick={onCancel}>
        {i18n.t("orgAccess.cancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={isPending} disabled={isEmpty}>
        {i18n.t("orgAccess.grants.assign.submit")}
      </Button>
    </DialogFooter>
  );
}
