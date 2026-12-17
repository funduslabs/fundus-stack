import type { Assignee } from "@fundusstack/platform-sdk";
import { usePermissionAssignees, useRoleAssignees } from "@fundusstack/platform-sdk/react";
import { Badge, Button, DataTable, type IDataTableColumn, IconButton, PageSection } from "@fundusstack/ui";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import type { IHostI18n } from "../../interfaces/IHostI18n.ts";
import { unassignAccess } from "../api/organizationWrites.ts";
import { CHANGES } from "../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../hooks/useOrganizationWrite.ts";
import { useWriteErrorToast } from "../../hooks/useWriteErrorToast.ts";
import { usePrincipalNames } from "../../hooks/usePrincipalNames.ts";
import { PLATFORM_PERMISSIONS } from "../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../hooks/useCan.ts";
import { AssignToDialog } from "./AssignToDialog.tsx";
import { PrincipalLink } from "../../components/PrincipalLink.tsx";
import { InlineReadError } from "../../components/InlineReadError.tsx";

interface AssigneesSectionProps {
  readonly kind: "roles" | "permissions";
  /** The role or permission. */
  readonly target: { readonly id: string; readonly name: string };
  /** Whether it can be given at all; `member` and `owner`'s fixed set are shown read-only. */
  readonly assignable: boolean;
}

/**
 * Who holds a role or permission directly: users, teams (with or without
 * their subteams) and service accounts, with the actions to give it to
 * more of them and to take it back (`platform.manage_access`; the API
 * refuses what the user does not hold).
 */
export function AssigneesSection({ kind, target, assignable }: AssigneesSectionProps) {
  const { i18n } = useHost();
  const can = useCan();
  const [assigning, setAssigning] = useState(false);
  const onError = useWriteErrorToast();
  const roleAssignees = useRoleAssignees(kind === "roles" ? target.id : undefined);
  const permissionAssignees = usePermissionAssignees(kind === "permissions" ? target.id : undefined);
  const query = kind === "roles" ? roleAssignees : permissionAssignees;
  const assignees = query.data?.pages.flatMap((page) => page.items) ?? [];
  const names = usePrincipalNames(assignees);
  const nameOf = (assignee: Assignee) => names.get(assignee.id) ?? assignee.id;
  const remove = useOrganizationWrite({
    changes: CHANGES.access,
    write: unassignAccess,
    success: ({ subject }) =>
      i18n.t("orgAccess.grants.removedFrom", {
        name: target.name,
        subject: names.get(subject.id) ?? subject.id,
      }),
  });
  const manage = assignable && can(PLATFORM_PERMISSIONS.manageAccess);
  const columns = assigneeColumns({
    i18n,
    nameOf,
    removing: remove.isPending,
    ...(manage
      ? {
          onRemove: (assignee: Assignee) =>
            remove.mutate(
              { subject: { type: assignee.type, id: assignee.id }, kind, ids: [target.id] },
              { onError },
            ),
        }
      : {}),
  });
  return (
    <PageSection
      title={i18n.t("orgAccess.assignees.title")}
      description={i18n.t(`orgAccess.assignees.${kind}Description`)}
      actions={
        manage && (
          <Button onClick={() => setAssigning(true)}>
            <Plus /> {i18n.t("orgAccess.assignees.assign")}
          </Button>
        )
      }
    >
      {query.isError ? (
        <InlineReadError error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <DataTable
          caption={i18n.t("orgAccess.assignees.title")}
          columns={columns}
          rows={assignees}
          getRowId={(assignee) => `${assignee.type}:${assignee.id}`}
          isLoading={query.isPending}
          emptyState={i18n.t("orgAccess.assignees.empty")}
        />
      )}
      {query.hasNextPage && (
        <Button
          variant="ghost"
          isLoading={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
        >
          {i18n.t("orgAccess.loadMore")}
        </Button>
      )}
      <AssignToDialog
        kind={kind}
        target={target}
        assigned={assignees}
        open={assigning}
        onOpenChange={setAssigning}
      />
    </PageSection>
  );
}

/** What the columns of the assignees table depend on. */
interface AssigneeColumnsInput {
  readonly i18n: IHostI18n;
  readonly nameOf: (assignee: Assignee) => string;
  readonly removing: boolean;
  /** Takes the role or permission back; without it the table has no actions. */
  readonly onRemove?: (assignee: Assignee) => void;
}

/** The columns of the assignees table: name (teams link to their page), kind, reach and the remove action. */
function assigneeColumns({
  i18n,
  nameOf,
  removing,
  onRemove,
}: AssigneeColumnsInput): IDataTableColumn<Assignee>[] {
  const columns: IDataTableColumn<Assignee>[] = [
    {
      id: "name",
      header: i18n.t("orgAccess.name"),
      cell: (assignee) => <PrincipalLink principal={assignee} name={nameOf(assignee)} />,
    },
    {
      id: "type",
      header: i18n.t("orgAccess.assignees.type"),
      cell: (assignee) => <Badge>{i18n.t(`orgAccess.picker.${assignee.type}`)}</Badge>,
    },
    {
      id: "reach",
      header: i18n.t("orgAccess.grants.reach"),
      cell: (assignee) =>
        assignee.type === "teams"
          ? i18n.t(assignee.includeSubteams ? "orgAccess.grants.withSubteams" : "orgAccess.grants.directOnly")
          : "",
    },
  ];
  if (onRemove !== undefined) {
    columns.push({
      id: "actions",
      header: <span className="sr-only">{i18n.t("orgAccess.actions")}</span>,
      align: "end",
      cell: (assignee) => (
        <IconButton
          label={i18n.t("orgAccess.grants.remove", { name: nameOf(assignee) })}
          icon={<X />}
          variant="danger-ghost"
          size="sm"
          disabled={removing}
          onClick={() => onRemove(assignee)}
        />
      ),
    });
  }
  return columns;
}
