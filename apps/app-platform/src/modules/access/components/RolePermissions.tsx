import { PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { WriteRefusal } from "./WriteRefusal.tsx";
import type { IRolePermissionsProps } from "../interfaces/IRolePermissionsProps.ts";
import { RolePermissionsActions } from "./RolePermissionsActions.tsx";
import { RolePermissionsChecklist } from "./RolePermissionsChecklist.tsx";
import { useRolePermissionsDraft } from "../hooks/useRolePermissionsDraft.ts";
import { useSaveRolePermissions } from "../hooks/useSaveRolePermissions.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * The permissions a role confers, changed as a whole set.
 *
 * @param props The role as read and whether the user may change its permissions.
 * @returns The section.
 */
export function RolePermissions({ role, isEditable }: IRolePermissionsProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const { resource } = role;
  const draft = useRolePermissionsDraft({ role });
  const save = useSaveRolePermissions(resource.attributes.name ?? resource.id);
  function handleSave(): void {
    save.mutate({ id: resource.id, etag: draft.etag, permissionIds: [...draft.selected] });
  }
  const isOwner = resource.attributes.builtIn === "owner";
  return (
    <PageSection
      title={t("rolesPermissions")}
      description={t(isOwner ? "rolesOwnerPermissions" : "rolesPermissionsDescription")}
      actions={
        isEditable && <RolePermissionsActions draft={draft} isSaving={save.isPending} onSave={handleSave} />
      }
    >
      <WriteRefusal title={i18n.t("orgAccess.notSaved")} error={save.error} className="mb-5" />
      {/* Locked while saving: the draft's version moves on with the save. */}
      <RolePermissionsChecklist draft={draft} disabled={!isEditable || save.isPending} />
    </PageSection>
  );
}
