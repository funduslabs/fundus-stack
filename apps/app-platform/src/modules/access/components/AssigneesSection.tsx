import { Button, PageSection } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../../hooks/useCan.ts";
import { AssignToDialog } from "./AssignToDialog.tsx";
import { AssigneesList } from "./AssigneesList.tsx";
import type { IAssigneesSectionProps } from "../interfaces/IAssigneesSectionProps.ts";
import { useAssigneesTable } from "../hooks/useAssigneesTable.ts";
import { useAssignees } from "../hooks/useAssignees.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { ACCESS_KIND_TEXTS } from "../constants/ACCESS_KIND_TEXTS.ts";

/**
 * Who holds a role or permission directly: users, teams (with or without
 * their subteams) and service accounts, with the actions to give it to
 * more of them and to take it back (`platform.manage_access`; the API
 * refuses what the user does not hold).
 *
 * @param props The kind, the role or permission, and whether it can be given at all.
 * @returns The section.
 */
export function AssigneesSection({ kind, target, isAssignable }: IAssigneesSectionProps): JSX.Element {
  const t = useAccessText();
  const can = useCan();
  const [isAssigning, setIsAssigning] = useState(false);
  const query = useAssignees(kind, target.id);
  const assignees = query.data?.pages.flatMap((page) => page.items) ?? [];
  const canManage = isAssignable && can(PLATFORM_PERMISSIONS.manageAccess);
  const table = useAssigneesTable({ kind, target, assignees, canManage });
  function handleAssign(): void {
    setIsAssigning(true);
  }
  const assignButton = canManage && (
    <Button onClick={handleAssign}>
      <Plus /> {t.fixed("assigneesAssign")}
    </Button>
  );
  return (
    <PageSection
      title={t.fixed("assigneesTitle")}
      description={t.fixed(ACCESS_KIND_TEXTS[kind].assignees)}
      actions={assignButton}
    >
      <AssigneesList query={query} table={table} />
      <AssignToDialog
        kind={kind}
        target={target}
        assigned={assignees}
        open={isAssigning}
        onOpenChange={setIsAssigning}
      />
    </PageSection>
  );
}
