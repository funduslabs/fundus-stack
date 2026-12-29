import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { ReadFailure } from "../../../components/ReadFailure.tsx";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../../hooks/useCan.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useAllRoles } from "../hooks/useAllRoles.ts";
import { RoleFormDialog } from "./RoleFormDialog.tsx";
import { SearchableRoles } from "./SearchableRoles.tsx";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * The roles of the organisation: the built-in `owner`, `admin` and
 * `member` first, then the custom roles, with a search. Holders of
 * `platform.manage_access` create custom roles here, also with the command
 * menu (`?action=create`).
 *
 * @returns The page.
 */
export function RolesPage(): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const can = useCan();
  const [isCreating, setIsCreating] = useState(false);
  useRequestedAction("create", () => setIsCreating(can(PLATFORM_PERMISSIONS.manageAccess)));
  const roles = useAllRoles();
  if (roles.isError) return <ReadFailure error={roles.error} />;
  function handleCreate(): void {
    setIsCreating(true);
  }
  const createButton = can(PLATFORM_PERMISSIONS.manageAccess) && (
    <Button variant="primary" onClick={handleCreate}>
      <Plus /> {t.fixed("rolesCreate")}
    </Button>
  );
  return (
    <Page>
      <PageHeader
        title={i18n.fixed("orgAccess.roles.title")}
        description={t.fixed("rolesDescription")}
        actions={createButton}
      />
      <SearchableRoles roles={roles.data} />
      <RoleFormDialog mode="create" open={isCreating} onOpenChange={setIsCreating} />
    </Page>
  );
}
