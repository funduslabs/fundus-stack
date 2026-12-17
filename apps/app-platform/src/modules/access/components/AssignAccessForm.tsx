import { DialogBody } from "@fundusstack/ui";
import { type FormEvent, type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { AllPermissionsChecklist } from "./AllPermissionsChecklist.tsx";
import { AssignFooter } from "./AssignFooter.tsx";
import type { IAssignAccessDialogProps } from "../interfaces/IAssignAccessDialogProps.ts";
import { RoleChoice } from "./RoleChoice.tsx";
import { SubteamsSwitch } from "./SubteamsSwitch.tsx";
import { WriteRefusal } from "./WriteRefusal.tsx";
import { useAssignAccess } from "../hooks/useAssignAccess.ts";

/**
 * The choice of roles or permissions and its submission.
 *
 * @param props The subject, the kind, what it holds and how to close the dialog.
 * @returns The form.
 */
export function AssignAccessForm({
  subject,
  kind,
  assigned,
  onOpenChange,
}: IAssignAccessDialogProps): JSX.Element {
  const { i18n } = useHost();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [isIncludingSubteams, setIsIncludingSubteams] = useState(false);
  const write = useAssignAccess(kind, onOpenChange);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    write.mutate({ subject, kind, ids: [...selected], includeSubteams: isIncludingSubteams });
  }
  function handleCancel(): void {
    onOpenChange(false);
  }
  return (
    <form className="contents" onSubmit={handleSubmit}>
      <DialogBody className="flex flex-col gap-6">
        {kind === "permissions" ? (
          <AllPermissionsChecklist selected={selected} onSelectedChange={setSelected} locked={assigned} />
        ) : (
          <RoleChoice assigned={assigned} selected={selected} onSelectedChange={setSelected} />
        )}
        {subject.type === "teams" && (
          <SubteamsSwitch checked={isIncludingSubteams} onCheckedChange={setIsIncludingSubteams} />
        )}
        <WriteRefusal title={i18n.t("orgAccess.grants.assign.refused")} error={write.error} />
      </DialogBody>
      <AssignFooter isPending={write.isPending} isEmpty={selected.size === 0} onCancel={handleCancel} />
    </form>
  );
}
