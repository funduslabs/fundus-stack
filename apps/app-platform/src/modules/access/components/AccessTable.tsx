import { Button, PageSection } from "@fundusstack/ui";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { AccessList } from "./AccessList.tsx";
import { AssignAccessDialog } from "./AssignAccessDialog.tsx";
import type { IAccessTableProps } from "../interfaces/IAccessTableProps.ts";
import { useAccessColumns } from "../hooks/useAccessColumns.tsx";

/**
 * The roles or the permissions of a subject in a section of the page, with
 * the dialog that gives more.
 *
 * @param props The kind, the subject, its rows and whether the user may change them.
 * @returns The section.
 */
export function AccessTable({
  kind,
  subject,
  subjectName,
  access,
  canManage,
}: IAccessTableProps): JSX.Element {
  const { i18n } = useHost();
  const [isAssigning, setIsAssigning] = useState(false);
  const columns = useAccessColumns({ kind, subject, rows: access.rows, canManage });
  function handleAssign(): void {
    setIsAssigning(true);
  }
  // Only once the assignments are known: giving one again would replace its reach.
  const assignButton = canManage && !access.isLoading && access.error === null && (
    <Button onClick={handleAssign}>
      <Plus /> {i18n.t(`orgAccess.grants.assign.${kind}`)}
    </Button>
  );
  return (
    <PageSection
      title={i18n.t(`orgAccess.grants.${kind}Title`)}
      description={i18n.t(`orgAccess.grants.${kind}Description`)}
      actions={assignButton}
    >
      <AccessList kind={kind} subjectName={subjectName} access={access} columns={columns} />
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
