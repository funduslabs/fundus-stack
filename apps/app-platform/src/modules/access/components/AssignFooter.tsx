import { Button, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IAssignFooterProps } from "../interfaces/IAssignFooterProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * Cancel and submit of an assignment dialog, after how much is chosen.
 *
 * @param props Whether it is being sent, whether anything is chosen and how much, and the cancel.
 * @returns The footer.
 */
export function AssignFooter({ isPending, isEmpty, summary, onCancel }: IAssignFooterProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  return (
    <DialogFooter>
      {summary}
      <Button type="button" onClick={onCancel}>
        {i18n.fixed("orgAccess.cancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={isPending} disabled={isEmpty}>
        {t.fixed("grantsAssignSubmit")}
      </Button>
    </DialogFooter>
  );
}
