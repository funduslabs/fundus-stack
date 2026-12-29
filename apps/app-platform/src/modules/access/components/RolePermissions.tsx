import { PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { PageSaveBar } from "../../../components/PageSaveBar.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { WriteRefusal } from "./WriteRefusal.tsx";
import type { IRolePermissionsProps } from "../interfaces/IRolePermissionsProps.ts";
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
  function savePermissions(): Promise<boolean> {
    const change = { id: resource.id, etag: draft.etag, permissionIds: [...draft.selected] };
    return save.mutateAsync(change).then(
      () => true,
      () => false,
    );
  }
  function handleDiscard(): void {
    draft.reset();
    save.reset();
  }
  const isOwner = resource.attributes.builtIn === "owner";
  return (
    <PageSection
      title={t.fixed("rolesPermissions")}
      description={t.fixed(isOwner ? "rolesOwnerPermissions" : "rolesPermissionsDescription")}
    >
      <WriteRefusal title={i18n.fixed("orgAccess.notSaved")} error={save.error} className="mb-5" />
      {/* Locked while saving: the draft's version moves on with the save. */}
      <RolePermissionsChecklist draft={draft} disabled={!isEditable || save.isPending} />
      {isEditable && (
        <PageSaveBar
          isChanged={draft.isChanged}
          isSaving={save.isPending}
          save={savePermissions}
          onDiscard={handleDiscard}
        />
      )}
    </PageSection>
  );
}
