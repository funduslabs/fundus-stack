import { Button, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IAssignFooterProps } from "../interfaces/IAssignFooterProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * Cancel and submit of an assignment dialog.
 *
 * @param props Whether it is being sent, whether anything is chosen, and the cancel.
 * @returns The footer.
 */
export function AssignFooter({ isPending, isEmpty, onCancel }: IAssignFooterProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  return (
    <DialogFooter>
      <Button type="button" onClick={onCancel}>
        {i18n.t("orgAccess.cancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={isPending} disabled={isEmpty}>
        {t("grantsAssignSubmit")}
      </Button>
    </DialogFooter>
  );
}
