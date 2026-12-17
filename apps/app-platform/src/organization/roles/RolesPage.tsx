import { useRequestedAction } from "@fundusstack/module-sdk";
import type { Role } from "@fundusstack/platform-sdk";
import {
  Button,
  DataTable,
  type IDataTableColumn,
  Link,
  Page,
  PageHeader,
  TableCellText,
} from "@fundusstack/ui";
import { Link as RouterLink, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import type { IHostI18n } from "../../interfaces/IHostI18n.ts";
import { useAllRoles } from "../api/useCatalogue.ts";
import { ReadFailure } from "../../components/ReadFailure.tsx";
import { PLATFORM_PERMISSIONS } from "../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../hooks/useCan.ts";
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
  const navigate = useNavigate();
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
        onRowClick={(role) => void navigate({ to: `/organization/roles/${encodeURIComponent(role.id)}` })}
        isLoading={roles.isPending}
      />
      <RoleFormDialog mode="create" open={creating} onOpenChange={setCreating} />
    </Page>
  );
}

/** The columns of the roles table: name with description (linking to the role) and kind. */
function roleColumns(i18n: IHostI18n): IDataTableColumn<Role>[] {
  return [
    {
      id: "name",
      header: i18n.t("orgAccess.name"),
      cell: (role) => (
        <TableCellText
          title={
            <Link asChild>
              <RouterLink to={`/organization/roles/${encodeURIComponent(role.id)}`}>
                {role.name ?? role.id}
              </RouterLink>
            </Link>
          }
          description={role.description}
        />
      ),
    },
    { id: "kind", header: i18n.t("orgAccess.roles.kind"), cell: (role) => <RoleKindBadge role={role} /> },
  ];
}
