import { Form, DialogBody, type IPrincipalReference, principalKey } from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { OrganizationPrincipalPicker } from "../../../components/OrganizationPrincipalPicker.tsx";
import { ASSIGNEE_TYPES } from "../constants/ASSIGNEE_TYPES.ts";
import { AssignFooter } from "./AssignFooter.tsx";
import type { IAssignToDialogProps } from "../interfaces/IAssignToDialogProps.ts";
import { SubteamsSwitch } from "./SubteamsSwitch.tsx";
import { WriteRefusal } from "./WriteRefusal.tsx";
import { useAssignTo } from "../hooks/useAssignTo.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * The choice of principals and its submission.
 *
 * @param props The kind, the role or permission, who holds it and how to close the dialog.
 * @returns The form.
 */
export function AssignToForm({ kind, target, assigned, onOpenChange }: IAssignToDialogProps): JSX.Element {
  const t = useAccessText();
  const [selected, setSelected] = useState<Map<string, IPrincipalReference>>(new Map());
  const [isIncludingSubteams, setIsIncludingSubteams] = useState(false);
  const write = useAssignTo(kind, target, onOpenChange);
  const isChoosingTeams = [...selected.values()].some((principal) => principal.type === "teams");
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (selected.size === 0 || write.isPending) return;
    write.mutate({ principals: [...selected.values()], isIncludingSubteams });
  }
  function handleCancel(): void {
    onOpenChange(false);
  }
  return (
    <Form className="contents" onSubmit={handleSubmit}>
      <DialogBody className="flex flex-col gap-6">
        <OrganizationPrincipalPicker
          types={ASSIGNEE_TYPES}
          selected={selected}
          onSelectedChange={setSelected}
          excluded={new Set(assigned.map(principalKey))}
        />
        {isChoosingTeams && (
          <SubteamsSwitch checked={isIncludingSubteams} onCheckedChange={setIsIncludingSubteams} />
        )}
        <WriteRefusal title={t.fixed("grantsAssignRefused")} error={write.error} />
      </DialogBody>
      <AssignFooter isPending={write.isPending} isEmpty={selected.size === 0} onCancel={handleCancel} />
    </Form>
  );
}
