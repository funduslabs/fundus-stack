import { Button, PageSection } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { AccessList } from "./AccessList.tsx";
import { AssignAccessDialog } from "./AssignAccessDialog.tsx";
import type { IAccessTableProps } from "../interfaces/IAccessTableProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { ACCESS_KIND_TEXTS } from "../constants/ACCESS_KIND_TEXTS.ts";

/**
 * The roles or the permissions of a subject in a section of the page, with
 * the dialog that gives more.
 *
 * @param props The kind, the subject, its rows and whether the user may change them.
 * @returns The section.
 */
export function AccessTable(props: IAccessTableProps): JSX.Element {
  const { kind, subject, subjectName, access, canManage } = props;
  const t = useAccessText();
  const [isAssigning, setIsAssigning] = useState(false);
  function handleAssign(): void {
    setIsAssigning(true);
  }
  // Only once the assignments are known: giving one again would replace its reach.
  const assignButton = canManage && !access.isLoading && access.error === null && (
    <Button onClick={handleAssign}>
      <Plus /> {t.fixed(ACCESS_KIND_TEXTS[kind].assign)}
    </Button>
  );
  return (
    <PageSection
      title={t.fixed(ACCESS_KIND_TEXTS[kind].title)}
      description={t.fixed(ACCESS_KIND_TEXTS[kind].description)}
      actions={assignButton}
    >
      <AccessList {...props} />
      <AssignAccessDialog
        subject={subject}
        subjectName={subjectName}
        kind={kind}
        assigned={new Set(access.rows.map((row) => row.id))}
        open={isAssigning}
        onOpenChange={setIsAssigning}
      />
    </PageSection>
  );
}
