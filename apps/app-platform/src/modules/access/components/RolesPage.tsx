import { useRequestedAction } from "@fundusstack/module-sdk";
import type { IRole } from "@fundusstack/platform-sdk";
import { Button, DataTable, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { ReadFailure } from "../../../components/ReadFailure.tsx";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../../hooks/useCan.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useAllRoles } from "../hooks/useAllRoles.ts";
import { RoleFormDialog } from "./RoleFormDialog.tsx";
import { useRoleColumns } from "../hooks/useRoleColumns.tsx";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * The roles of the organisation: the built-in `owner`, `admin` and
 * `member` first, then the custom roles. Holders of
 * `platform.manage_access` create custom roles here, also with the command
 * menu (`?action=create`).
 *
 * @returns The page.
 */
export function RolesPage(): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const navigate = useNavigate();
  const can = useCan();
  const [isCreating, setIsCreating] = useState(false);
  useRequestedAction("create", () => setIsCreating(can(PLATFORM_PERMISSIONS.manageAccess)));
  const roles = useAllRoles();
  const columns = useRoleColumns();
  if (roles.isError) return <ReadFailure error={roles.error} />;
  function handleCreate(): void {
    setIsCreating(true);
  }
  function handleRowClick(role: IRole): void {
    void navigate({ to: `/organization/roles/${encodeURIComponent(role.id)}` });
  }
  const createButton = can(PLATFORM_PERMISSIONS.manageAccess) && (
    <Button variant="primary" onClick={handleCreate}>
      <Plus /> {t("rolesCreate")}
    </Button>
  );
  return (
    <Page>
      <PageHeader title={i18n.t("orgAccess.roles.title")} actions={createButton} />
      <DataTable
        caption={i18n.t("orgAccess.roles.title")}
        columns={columns}
        rows={roles.data ?? []}
        getRowId={(role) => role.id}
        onRowClick={handleRowClick}
        isLoading={roles.isPending}
      />
      <RoleFormDialog mode="create" open={isCreating} onOpenChange={setIsCreating} />
    </Page>
  );
}
