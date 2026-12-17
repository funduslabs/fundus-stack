import { Button, PageSection } from "@fundusstack/ui";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../../hooks/useCan.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { AssignToDialog } from "./AssignToDialog.tsx";
import { AssigneesList } from "./AssigneesList.tsx";
import type { IAssigneesSectionProps } from "../interfaces/IAssigneesSectionProps.ts";
import { useAssigneeColumns } from "../hooks/useAssigneeColumns.tsx";
import { useAssignees } from "../hooks/useAssignees.ts";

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
  const { i18n } = useHost();
  const can = useCan();
  const [isAssigning, setIsAssigning] = useState(false);
  const query = useAssignees(kind, target.id);
  const assignees = query.data?.pages.flatMap((page) => page.items) ?? [];
  const canManage = isAssignable && can(PLATFORM_PERMISSIONS.manageAccess);
  const columns = useAssigneeColumns({ kind, target, assignees, canManage });
  function handleAssign(): void {
    setIsAssigning(true);
  }
  const assignButton = canManage && (
    <Button onClick={handleAssign}>
      <Plus /> {i18n.t("orgAccess.assignees.assign")}
    </Button>
  );
  return (
    <PageSection
      title={i18n.t("orgAccess.assignees.title")}
      description={i18n.t(`orgAccess.assignees.${kind}Description`)}
      actions={assignButton}
    >
      <AssigneesList query={query} assignees={assignees} columns={columns} />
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
