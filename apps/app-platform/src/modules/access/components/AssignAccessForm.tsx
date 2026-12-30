import { Form, DialogBody } from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { AccessChoice } from "./AccessChoice.tsx";
import { AccessSearch } from "./AccessSearch.tsx";
import { AssignFooter } from "./AssignFooter.tsx";
import type { IAssignAccessDialogProps } from "../interfaces/IAssignAccessDialogProps.ts";
import { SelectionSummary } from "./SelectionSummary.tsx";
import { SubteamsSwitch } from "./SubteamsSwitch.tsx";
import { WriteRefusal } from "./WriteRefusal.tsx";
import { useAssignAccess } from "../hooks/useAssignAccess.ts";
import { useSteadySearch } from "../hooks/useSteadySearch.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * The choice of roles or permissions, with a search, and its submission.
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
  const { search, setSearch, list } = useSteadySearch();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [isIncludingSubteams, setIsIncludingSubteams] = useState(false);
  const write = useAssignAccess(kind, onOpenChange);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (selected.size === 0 || write.isPending) return;
    write.mutate({ subject, kind, ids: [...selected], isIncludingSubteams });
  }
  return (
    <Form className="contents" onSubmit={handleSubmit}>
      <div className="px-6 pt-1 pb-3">
        <AccessSearch kind={kind} search={search} onSearchChange={setSearch} />
      </div>
      <DialogBody>
        <div {...list} className="flex flex-col gap-6">
          <AccessChoice {...{ kind, assigned, search, selected }} onSelectedChange={setSelected} />
          {subject.type === "teams" && (
            <SubteamsSwitch checked={isIncludingSubteams} onCheckedChange={setIsIncludingSubteams} />
          )}
          <WriteRefusal title={t.fixed("grantsAssignRefused")} error={write.error} />
        </div>
      </DialogBody>
      <AssignFooter
        isPending={write.isPending}
        isEmpty={selected.size === 0}
        summary={<SelectionSummary kind={kind} count={selected.size} />}
        onCancel={() => onOpenChange(false)}
      />
    </Form>
  );
}
