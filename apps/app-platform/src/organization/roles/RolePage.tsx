import {
  Alert,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Page,
  PageHeader,
  PageSection,
  Spinner,
} from "@fundusstack/ui";
import { Link as RouterLink, useNavigate, useParams } from "@tanstack/react-router";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import { AssigneesSection } from "../access/AssigneesSection.tsx";
import { PermissionChecklist } from "../access/PermissionChecklist.tsx";
import { deleteRole, updateRole } from "../api/organizationWrites.ts";
import { useAllPermissions } from "../api/useCatalogue.ts";
import type { IEditableResource } from "../../interfaces/IEditableResource.ts";
import { useOrganizationResource } from "../../hooks/useOrganizationResource.ts";
import { CHANGES } from "../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../hooks/useOrganizationWrite.ts";
import { useWriteErrorToast } from "../../hooks/useWriteErrorToast.ts";
import { describeWriteError } from "../../services/describeWriteError.ts";
import { ReadFailure } from "../../components/ReadFailure.tsx";
import { PLATFORM_PERMISSIONS } from "../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../hooks/useCan.ts";
import { RoleFormDialog } from "./RoleFormDialog.tsx";
import { RoleKindBadge } from "./RoleKindBadge.tsx";
import { InlineReadError } from "../../components/InlineReadError.tsx";

/** The attributes of a role the page shows. */
interface RoleAttributes {
  readonly name?: string;
  readonly description?: string;
  readonly builtIn?: "owner" | "admin" | "member" | null;
}

/**
 * A role: its permissions and who holds it directly. Holders of
 * `platform.manage_access` change the permissions of custom roles and of
 * `admin` and `member` (never `owner`'s), rename and delete custom roles,
 * and give the role to users, teams and service accounts.
 */
export function RolePage() {
  const { i18n } = useHost();
  const { roleId = "" } = useParams({ strict: false });
  const role = useOrganizationResource<RoleAttributes>(`/roles/${encodeURIComponent(roleId)}`);
  if (role.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  if (role.data === undefined) return <ReadFailure error={role.error} />;
  return <RoleDetails key={role.data.resource.id} role={role.data} />;
}

/** The page of a role that was read. */
function RoleDetails({ role }: { readonly role: IEditableResource<RoleAttributes> }) {
  const { i18n } = useHost();
  const can = useCan();
  const navigate = useNavigate();
  const onError = useWriteErrorToast();
  const { resource, etag } = role;
  const name = resource.attributes.name ?? resource.id;
  const description = resource.attributes.description ?? "";
  const builtIn = resource.attributes.builtIn ?? null;
  const manage = can(PLATFORM_PERMISSIONS.manageAccess);
  const [editing, setEditing] = useState(false);
  const remove = useOrganizationWrite({
    changes: CHANGES.roles,
    write: deleteRole,
    success: () => i18n.t("orgAccess.roles.deleted", { name }),
    done: () => void navigate({ to: "/organization/roles" }),
  });
  return (
    <Page>
      <PageHeader
        back={{
          label: i18n.t("orgAccess.roles.title"),
          link: <RouterLink to="/organization/roles" />,
        }}
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <RouterLink to="/organization/roles">{i18n.t("orgAccess.roles.title")}</RouterLink>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        }
        title={name}
        description={description}
        actions={
          manage &&
          builtIn === null && (
            <>
              <Button onClick={() => setEditing(true)}>
                <Pencil /> {i18n.t("orgAccess.roles.edit")}
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="danger">
                    <Trash2 /> {i18n.t("orgAccess.roles.delete")}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{i18n.t("orgAccess.roles.deleteTitle", { name })}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {i18n.t("orgAccess.roles.deleteDescription")}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{i18n.t("orgAccess.cancel")}</AlertDialogCancel>
                    <AlertDialogAction
                      variant="danger"
                      onClick={() => remove.mutate({ id: resource.id, etag }, { onError })}
                    >
                      {i18n.t("orgAccess.delete")}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )
        }
      >
        <RoleKindBadge role={{ builtIn }} />
      </PageHeader>
      <RolePermissions role={role} editable={manage && builtIn !== "owner"} />
      <AssigneesSection kind="roles" target={{ id: resource.id, name }} assignable={builtIn !== "member"} />
      {builtIn === null && (
        <RoleFormDialog
          mode="edit"
          role={{ id: resource.id, name, description }}
          etag={etag}
          open={editing}
          onOpenChange={setEditing}
        />
      )}
    </Page>
  );
}

/** The permissions a role confers, changed as a whole set. */
function RolePermissions({
  role,
  editable,
}: {
  readonly role: IEditableResource<RoleAttributes>;
  readonly editable: boolean;
}) {
  const { i18n } = useHost();
  const permissions = useAllPermissions();
  const { resource, etag } = role;
  const linkage = resource.relationships?.["permissions"]?.data;
  const held = Array.isArray(linkage) ? linkage.map((entry: { id: string }) => entry.id) : [];
  // The draft keeps the version it started from, so a change made meanwhile is refused (`412`).
  const [draft, setDraft] = useState(() => ({ etag, held, selected: new Set(held) }));
  const unedited = sameSet(draft.selected, draft.held);
  if (draft.etag !== etag && (unedited || sameSet(draft.selected, held))) {
    // A newer version and nothing unsaved (or the draft was just saved): show it.
    setDraft({ etag, held, selected: new Set(held) });
  }
  const changed = !unedited;
  const selected = draft.selected;
  const setSelected = (next: Set<string>) => setDraft({ ...draft, selected: next });
  const save = useOrganizationWrite({
    changes: CHANGES.roles,
    write: updateRole,
    success: () =>
      i18n.t("orgAccess.roles.permissionsSaved", { name: resource.attributes.name ?? resource.id }),
  });
  return (
    <PageSection
      title={i18n.t("orgAccess.roles.permissions")}
      description={i18n.t(
        resource.attributes.builtIn === "owner"
          ? "orgAccess.roles.ownerPermissions"
          : "orgAccess.roles.permissionsDescription",
      )}
      actions={
        editable && (
          <>
            <Button disabled={!changed || save.isPending} onClick={() => setSelected(new Set(draft.held))}>
              {i18n.t("orgAccess.roles.reset")}
            </Button>
            <Button
              variant="primary"
              disabled={!changed}
              isLoading={save.isPending}
              onClick={() => save.mutate({ id: resource.id, etag: draft.etag, permissionIds: [...selected] })}
            >
              {i18n.t("orgAccess.roles.savePermissions")}
            </Button>
          </>
        )
      }
    >
      {save.error !== null && (
        <Alert tone="danger" role="alert" title={i18n.t("orgAccess.notSaved")} className="mb-5">
          {describeWriteError(i18n, save.error)}
        </Alert>
      )}
      {permissions.isError ? (
        <InlineReadError error={permissions.error} onRetry={() => void permissions.refetch()} />
      ) : permissions.data === undefined ? (
        <Spinner label={i18n.t("orgAccess.loading")} />
      ) : (
        <PermissionChecklist
          permissions={permissions.data}
          selected={selected}
          onSelectedChange={setSelected}
          // Locked while saving: the draft's version moves on with the save.
          disabled={!editable || save.isPending}
        />
      )}
    </PageSection>
  );
}

/** Whether a set holds exactly the ids of a list. */
function sameSet(set: ReadonlySet<string>, ids: readonly string[]): boolean {
  return set.size === ids.length && ids.every((id) => set.has(id));
}
