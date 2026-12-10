import { useRequestedAction } from "@funduslabs/module-sdk";
import type { Role } from "@funduslabs/platform-sdk";
import { Button, DataTable, type DataTableColumn, Link, Page, PageHeader } from "@funduslabs/ui";
import { Link as RouterLink } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useHost } from "../../host/HostContext.tsx";
import type { HostI18n } from "../../i18n/createHostI18n.ts";
import { useAllRoles } from "../api/useCatalogue.ts";
import { ReadFailure } from "../ReadFailure.tsx";
import { PLATFORM_PERMISSIONS, useCan } from "../useCan.ts";
import { RoleFormDialog } from "./RoleFormDialog.tsx";
import { RoleKindBadge } from "./RoleKindBadge.tsx";

/**
 * The roles of the organisation: the built-in `owner`, `admin` and
 * `member` first, then the custom roles. Holders of
 * `platform.manage_access` create custom roles here, also with the command
 * menu (`?action=create`).
 */
export function RolesPage() {
  const { i18n } = useHost();
  const can = useCan();
  const [creating, setCreating] = useState(false);
  useRequestedAction("create", () => setCreating(can(PLATFORM_PERMISSIONS.manageAccess)));
  const roles = useAllRoles();
  if (roles.isError) return <ReadFailure error={roles.error} />;
  const columns = roleColumns(i18n);
  return (
    <Page>
      <PageHeader
        title={i18n.t("orgAccess.roles.title")}
        description={i18n.t("orgAccess.roles.description")}
        actions={
          can(PLATFORM_PERMISSIONS.manageAccess) && (
            <Button variant="primary" onClick={() => setCreating(true)}>
              <Plus /> {i18n.t("orgAccess.roles.create")}
            </Button>
          )
        }
      />
      <DataTable
        caption={i18n.t("orgAccess.roles.title")}
        columns={columns}
        rows={roles.data ?? []}
        getRowId={(role) => role.id}
        loading={roles.isPending}
      />
      <RoleFormDialog mode="create" open={creating} onOpenChange={setCreating} />
    </Page>
  );
}

/** The columns of the roles table: name with description (linking to the role) and kind. */
function roleColumns(i18n: HostI18n): DataTableColumn<Role>[] {
  return [
    {
      id: "name",
      header: i18n.t("orgAccess.name"),
      cell: (role) => (
        <span className="flex flex-col">
          <Link asChild>
            <RouterLink to={`/organization/roles/${encodeURIComponent(role.id)}`}>
              {role.name ?? role.id}
            </RouterLink>
          </Link>
          <span className="text-sm text-fg-muted">{role.description}</span>
        </span>
      ),
    },
    { id: "kind", header: i18n.t("orgAccess.roles.kind"), cell: (role) => <RoleKindBadge role={role} /> },
  ];
}
