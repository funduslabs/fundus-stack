import { Button, Heading } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import { type JSX, useId, useState } from "react";
import { AccessList } from "./AccessList.tsx";
import { AssignAccessDialog } from "./AssignAccessDialog.tsx";
import type { IAccessTableProps } from "../interfaces/IAccessTableProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { ACCESS_KIND_TEXTS } from "../constants/ACCESS_KIND_TEXTS.ts";

/**
 * The roles or the permissions of a subject as one half of the
 * `AccessSection`, with the dialog that gives more.
 *
 * @param props The kind, the subject, its rows and whether the user may change them.
 * @returns The half, with its heading.
 */
export function AccessTable(props: IAccessTableProps): JSX.Element {
  const { kind, subject, subjectName, access, canManage } = props;
  const t = useAccessText();
  const titleId = useId();
  const [isAssigning, setIsAssigning] = useState(false);
  function handleAssign(): void {
    setIsAssigning(true);
  }
  // Only once the assignments are known: giving one again would replace its reach.
  const canAssign = canManage && !access.isLoading && access.error === null;
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3">
      <div className="flex min-h-8 items-center justify-between gap-4">
        <Heading id={titleId} level={3} size="sm" className="text-base">
          {t.fixed(ACCESS_KIND_TEXTS[kind].title)}
        </Heading>
        {canAssign && (
          <Button size="sm" onClick={handleAssign}>
            <Plus /> {t.fixed(ACCESS_KIND_TEXTS[kind].assign)}
          </Button>
        )}
      </div>
      <AccessList {...props} />
      <AssignAccessDialog
        subject={subject}
        subjectName={subjectName}
        kind={kind}
        assigned={new Set(access.rows.map((row) => row.id))}
        open={isAssigning}
        onOpenChange={setIsAssigning}
      />
    </section>
  );
}
