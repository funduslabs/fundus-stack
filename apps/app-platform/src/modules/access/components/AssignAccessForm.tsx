import { DialogBody } from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { AllPermissionsChecklist } from "./AllPermissionsChecklist.tsx";
import { AssignFooter } from "./AssignFooter.tsx";
import type { IAssignAccessDialogProps } from "../interfaces/IAssignAccessDialogProps.ts";
import { RoleChoice } from "./RoleChoice.tsx";
import { SubteamsSwitch } from "./SubteamsSwitch.tsx";
import { WriteRefusal } from "./WriteRefusal.tsx";
import { useAssignAccess } from "../hooks/useAssignAccess.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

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
  const t = useAccessText();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [isIncludingSubteams, setIsIncludingSubteams] = useState(false);
  const write = useAssignAccess(kind, onOpenChange);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    write.mutate({ subject, kind, ids: [...selected], isIncludingSubteams });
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
        <WriteRefusal title={t("grantsAssignRefused")} error={write.error} />
      </DialogBody>
      <AssignFooter isPending={write.isPending} isEmpty={selected.size === 0} onCancel={handleCancel} />
    </form>
  );
}
