import { Button, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { ITeamFormFooterProps } from "../interfaces/ITeamFormFooterProps.ts";

/**
 * The buttons that cancel and submit the form of a team.
 *
 * @param props What the form does, its state and how to cancel it.
 * @returns The footer of the dialog.
 */
export function TeamFormFooter(props: ITeamFormFooterProps): JSX.Element {
  const { isEditing, isSaving, isIncomplete, onCancel } = props;
  const { i18n } = useHost();
  const t = useDirectoryText();
  return (
    <DialogFooter>
      <Button type="button" onClick={onCancel}>
        {i18n.fixed("orgAccess.cancel")}
      </Button>
      <Button type="submit" variant="primary" isLoading={isSaving} disabled={isIncomplete}>
        {isEditing ? i18n.fixed("orgAccess.save") : t.fixed("teamsCreate")}
      </Button>
    </DialogFooter>
  );
}
