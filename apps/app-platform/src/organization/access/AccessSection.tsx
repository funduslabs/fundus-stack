import {
  Badge,
  Button,
  Code,
  DataTable,
  type IDataTableColumn,
  IconButton,
  Link,
  PageSection,
} from "@fundusstack/ui";
import { Link as RouterLink } from "@tanstack/react-router";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import type { IHostI18n } from "../../interfaces/IHostI18n.ts";
import { accessPath, unassignAccess } from "../api/organizationWrites.ts";
import { useAllPermissions, useAllRoles } from "../api/useCatalogue.ts";
import type { ILinkage } from "../../interfaces/ILinkage.ts";
import { useOrganizationLinkage } from "../../hooks/useOrganizationLinkage.ts";
import { CHANGES } from "../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../hooks/useOrganizationWrite.ts";
import { useWriteErrorToast } from "../../hooks/useWriteErrorToast.ts";
import type { IPrincipalReference } from "../../interfaces/IPrincipalReference.ts";
import { InlineReadError } from "../../components/InlineReadError.tsx";
import { PLATFORM_PERMISSIONS } from "../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../hooks/useCan.ts";
import { AssignAccessDialog } from "./AssignAccessDialog.tsx";
import { useNamespaceName } from "./useNamespaceName.ts";

interface AccessSectionProps {
  /** The user, team or service account. */
  readonly subject: IPrincipalReference;
  readonly subjectName: string;
}

/** A role or permission the subject holds directly, as a row. */
interface AccessRow {
  readonly id: string;
  readonly name: string;
  readonly detail: string;
  readonly includeSubteams: boolean;
}

/**
 * The roles and permissions given to a user, team or service account
 * directly (not through its teams), with the actions to give more and take
 * them back for holders of `platform.manage_access`. Needs
 * `platform.view_access` to read; the page leaves it out without it.
 */
export function AccessSection({ subject, subjectName }: AccessSectionProps) {
  const can = useCan();
  const roles = useOrganizationLinkage(accessPath({ subject, kind: "roles" }));
  const permissions = useOrganizationLinkage(accessPath({ subject, kind: "permissions" }));
  const allRoles = useAllRoles();
  const allPermissions = useAllPermissions();
  const namespaceName = useNamespaceName();
  const roleRows = (roles.data ?? []).map((linkage) => {
    const role = allRoles.data?.find((candidate) => candidate.id === linkage.id);
    return toRow(linkage, role?.name ?? linkage.id, role?.description ?? "");
  });
  const permissionRows = (permissions.data ?? []).map((linkage) => {
    const permission = allPermissions.data?.find((candidate) => candidate.id === linkage.id);
    const namespace = permission?.namespace ?? linkage.id.split(".")[0] ?? "";
    return toRow(linkage, permission?.name ?? linkage.id, namespaceName(namespace));
  });
  const manage = can(PLATFORM_PERMISSIONS.manageAccess);
  return (
    <>
      <AccessTable
        kind="roles"
        subject={subject}
        subjectName={subjectName}
        rows={roleRows}
        loading={roles.isPending}
        error={roles.error}
        onRetry={() => void roles.refetch()}
        manage={manage}
      />
      <AccessTable
        kind="permissions"
        subject={subject}
        subjectName={subjectName}
        rows={permissionRows}
        loading={permissions.isPending}
        error={permissions.error}
        onRetry={() => void permissions.refetch()}
        manage={manage}
      />
    </>
  );
}

/** A row from the linkage, its name and a second line. */
function toRow(linkage: ILinkage, name: string, detail: string): AccessRow {
  return { id: linkage.id, name, detail, includeSubteams: linkage.meta?.includeSubteams === true };
}

interface AccessTableProps extends AccessSectionProps {
  readonly kind: "roles" | "permissions";
  readonly rows: readonly AccessRow[];
  readonly loading: boolean;
  /** Why the subject's assignments could not be read. */
  readonly error: Error | null;
  readonly onRetry: () => void;
  /** Whether the user may give and take (`platform.manage_access`); the API decides. */
  readonly manage: boolean;
}

/** The roles or the permissions of the subject in a section of the page. */
function AccessTable({
  kind,
  subject,
  subjectName,
  rows,
  loading,
  error,
  onRetry,
  manage,
}: AccessTableProps) {
  const { i18n } = useHost();
  const [assigning, setAssigning] = useState(false);
  const onError = useWriteErrorToast();
  const remove = useOrganizationWrite({
    changes: CHANGES.access,
    write: unassignAccess,
    success: ({ ids }) =>
      i18n.t("orgAccess.grants.removed", {
        name: rows.find((row) => row.id === ids[0])?.name ?? ids[0],
      }),
  });
  const columns = accessColumns({
    i18n,
    kind,
    teams: subject.type === "teams",
    removing: remove.isPending,
    ...(manage
      ? { onRemove: (row: AccessRow) => remove.mutate({ subject, kind, ids: [row.id] }, { onError }) }
      : {}),
  });
  return (
    <PageSection
      title={i18n.t(`orgAccess.grants.${kind}Title`)}
      description={i18n.t(`orgAccess.grants.${kind}Description`)}
      actions={
        // Only once the assignments are known: giving one again would replace its reach.
        manage &&
        !loading &&
        error === null && (
          <Button onClick={() => setAssigning(true)}>
            <Plus /> {i18n.t(`orgAccess.grants.assign.${kind}`)}
          </Button>
        )
      }
    >
      {error === null ? (
        <DataTable
          caption={i18n.t(`orgAccess.grants.${kind}Title`)}
          columns={columns}
          rows={rows}
          getRowId={(row) => row.id}
          isLoading={loading}
          emptyState={i18n.t(`orgAccess.grants.${kind}Empty`, { name: subjectName })}
        />
      ) : (
        <InlineReadError error={error} onRetry={onRetry} />
      )}
      <AssignAccessDialog
        subject={subject}
        subjectName={subjectName}
        kind={kind}
        assigned={new Set(rows.map((row) => row.id))}
        open={assigning}
        onOpenChange={setAssigning}
      />
    </PageSection>
  );
}

/** What the columns of an access table depend on. */
interface AccessColumnsInput {
  readonly i18n: IHostI18n;
  /** Whether the rows are roles or permissions, whose pages their names link to. */
  readonly kind: "roles" | "permissions";
  /** Whether the subject is a team, whose assignments may reach its subteams. */
  readonly teams: boolean;
  readonly removing: boolean;
  /** Takes a role or permission back; without it the table has no actions. */
  readonly onRemove?: (row: AccessRow) => void;
}

/** The columns of an access table: name, id, reach (teams) and the remove action. */
function accessColumns({
  i18n,
  kind,
  teams,
  removing,
  onRemove,
}: AccessColumnsInput): IDataTableColumn<AccessRow>[] {
  const columns: IDataTableColumn<AccessRow>[] = [
    {
      id: "name",
      header: i18n.t("orgAccess.name"),
      cell: (row) => (
        <span className="flex flex-col">
          <Link asChild className="font-medium">
            <RouterLink to={`/organization/${kind}/${encodeURIComponent(row.id)}`}>{row.name}</RouterLink>
          </Link>
          <span className="text-sm text-fg-muted">{row.detail}</span>
        </span>
      ),
    },
    { id: "id", header: i18n.t("orgAccess.id"), cell: (row) => <Code>{row.id}</Code> },
  ];
  if (teams) {
    columns.push({
      id: "reach",
      header: i18n.t("orgAccess.grants.reach"),
      cell: (row) => (
        <Badge tone={row.includeSubteams ? "data" : "neutral"}>
          {i18n.t(row.includeSubteams ? "orgAccess.grants.withSubteams" : "orgAccess.grants.directOnly")}
        </Badge>
      ),
    });
  }
  if (onRemove !== undefined) {
    columns.push({
      id: "actions",
      header: <span className="sr-only">{i18n.t("orgAccess.actions")}</span>,
      align: "end",
      cell: (row) => (
        <IconButton
          label={i18n.t("orgAccess.grants.remove", { name: row.name })}
          icon={<X />}
          variant="danger-ghost"
          size="sm"
          disabled={removing}
          onClick={() => onRemove(row)}
        />
      ),
    });
  }
  return columns;
}
