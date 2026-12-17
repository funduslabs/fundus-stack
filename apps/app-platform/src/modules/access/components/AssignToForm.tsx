import { DialogBody } from "@fundusstack/ui";
import { type FormEvent, type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { PrincipalPicker } from "../../../components/PrincipalPicker.tsx";
import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";
import { principalKey } from "../../../services/principalKey.ts";
import { ASSIGNEE_TYPES } from "../constants/ASSIGNEE_TYPES.ts";
import { AssignFooter } from "./AssignFooter.tsx";
import type { IAssignToDialogProps } from "../interfaces/IAssignToDialogProps.ts";
import { SubteamsSwitch } from "./SubteamsSwitch.tsx";
import { WriteRefusal } from "./WriteRefusal.tsx";
import { useAssignTo } from "../hooks/useAssignTo.ts";

/**
 * The choice of principals and its submission.
 *
 * @param props The kind, the role or permission, who holds it and how to close the dialog.
 * @returns The form.
 */
export function AssignToForm({ kind, target, assigned, onOpenChange }: IAssignToDialogProps): JSX.Element {
  const { i18n } = useHost();
  const [selected, setSelected] = useState<Map<string, IPrincipalReference>>(new Map());
  const [isIncludingSubteams, setIsIncludingSubteams] = useState(false);
  const write = useAssignTo(kind, target, onOpenChange);
  const isChoosingTeams = [...selected.values()].some((principal) => principal.type === "teams");
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    write.mutate({ principals: [...selected.values()], isIncludingSubteams });
  }
  function handleCancel(): void {
    onOpenChange(false);
  }
  return (
    <form className="contents" onSubmit={handleSubmit}>
      <DialogBody className="flex flex-col gap-6">
        <PrincipalPicker
          types={ASSIGNEE_TYPES}
          selected={selected}
          onSelectedChange={setSelected}
          excluded={new Set(assigned.map(principalKey))}
        />
        {isChoosingTeams && (
          <SubteamsSwitch checked={isIncludingSubteams} onCheckedChange={setIsIncludingSubteams} />
        )}
        <WriteRefusal title={i18n.t("orgAccess.grants.assign.refused")} error={write.error} />
      </DialogBody>
      <AssignFooter isPending={write.isPending} isEmpty={selected.size === 0} onCancel={handleCancel} />
    </form>
  );
}
