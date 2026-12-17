import type { AssignmentChange, ServiceAccount } from "@fundusstack/platform-sdk";
import {
  platformQueryKey,
  usePermissions,
  usePlatformClient,
  useRoles,
  useServiceAccountPermissions,
  useServiceAccountRoles,
  valueOrThrow,
} from "@fundusstack/platform-sdk/react";
import { Alert, PageSection, Skeleton, toast } from "@fundusstack/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type AssignmentEditorLabels, AssignmentEditor } from "../../access/AssignmentEditor.tsx";
import { errorText } from "../../services/errorText.ts";
import { useHost } from "../../providers/HostProvider.tsx";
import { useAllItems } from "../../hooks/useAllItems.ts";

/** A change of the account's direct roles or permissions. */
interface AccessChange {
  readonly kind: "roles" | "permissions";
  readonly action: "add" | "remove";
  readonly id: string;
  readonly label: string;
}

/**
 * The roles and permissions given to a service account directly (ADR
 * G-0012 §6.6). A new account holds none. Giving and taking needs
 * `platform.manage_access`; the platform refuses what the caller does not
 * hold itself, and the page says so.
 */
export function ServiceAccountAccess({
  serviceAccount,
  canManage,
}: {
  serviceAccount: ServiceAccount;
  canManage: boolean;
}) {
  const { i18n } = useHost();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const assignedRoles = useServiceAccountRoles(serviceAccount.id);
  const assignedPermissions = useServiceAccountPermissions(serviceAccount.id);
  const roles = useAllItems(useRoles());
  const permissions = useAllItems(usePermissions());
  const change = useMutation({
    mutationFn: ({ kind, action, id }: AccessChange) => {
      const input: AssignmentChange = { serviceAccountId: serviceAccount.id, ids: [id] };
      if (kind === "roles") {
        return action === "add"
          ? client.serviceAccounts.addRoles(input).then(valueOrThrow)
          : client.serviceAccounts.removeRoles(input).then(valueOrThrow);
      }
      return action === "add"
        ? client.serviceAccounts.addPermissions(input).then(valueOrThrow)
        : client.serviceAccounts.removePermissions(input).then(valueOrThrow);
    },
    onSuccess: async (_result, { kind, action, label }) => {
      await queryClient.invalidateQueries({
        queryKey: platformQueryKey(scope, "serviceAccounts", kind, serviceAccount.id),
      });
      toast(i18n.t(action === "add" ? "access.added" : "access.removed", { name: label }), {
        variant: "success",
      });
    },
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
  });
  const roleNames = new Map(roles.map((role) => [role.id, role.name ?? role.id]));
  const permissionsById = new Map(permissions.map((permission) => [permission.id, permission]));
  const roleItems = (assignedRoles.data ?? []).map(({ id }) => ({ id, label: roleNames.get(id) ?? id }));
  const permissionItems = (assignedPermissions.data ?? []).map(({ id }) => {
    const permission = permissionsById.get(id);
    return {
      id,
      label: permission?.name ?? id,
      ...(permission?.description === undefined ? {} : { description: permission.description }),
    };
  });
  const labelsOf = (kind: "role" | "permission", title: string): AssignmentEditorLabels => ({
    title,
    name: i18n.t("access.name"),
    empty: i18n.t(`access.${kind}Empty`),
    add: i18n.t("access.add"),
    select: i18n.t(`access.${kind}Select`),
    placeholder: i18n.t(`access.${kind}Placeholder`),
    search: i18n.t("common.search"),
    noResults: i18n.t("common.noResults"),
    remove: (name) => i18n.t("access.remove", { name }),
  });
  const failed = assignedRoles.error ?? assignedPermissions.error;

  return (
    <PageSection
      title={i18n.t("serviceAccounts.access.title")}
      description={i18n.t("serviceAccounts.access.description")}
    >
      {failed !== null ? (
        <Alert tone="danger">{errorText(i18n, failed)}</Alert>
      ) : assignedRoles.isPending || assignedPermissions.isPending ? (
        <Skeleton className="h-24" />
      ) : (
        <div className="grid gap-8 lg:grid-cols-2">
          <AssignmentEditor
            items={roleItems}
            options={roles
              // `member` is held by every active user and is for users only.
              .filter((role) => role.builtIn !== "member" && !roleItems.some((item) => item.id === role.id))
              .map((role) => ({ value: role.id, label: role.name ?? role.id }))}
            canManage={canManage}
            busy={change.isPending}
            labels={labelsOf("role", i18n.t("access.roles"))}
            onAdd={(id) =>
              change.mutate({ kind: "roles", action: "add", id, label: roleNames.get(id) ?? id })
            }
            onRemove={(item) => change.mutate({ kind: "roles", action: "remove", ...item })}
          />
          <AssignmentEditor
            items={permissionItems}
            options={permissions
              .filter((permission) => !permissionItems.some((item) => item.id === permission.id))
              .map((permission) => ({
                value: permission.id,
                label: permission.name ?? permission.id,
                keywords: [permission.id],
                description: permission.id,
              }))}
            canManage={canManage}
            busy={change.isPending}
            labels={labelsOf("permission", i18n.t("access.permissions"))}
            onAdd={(id) =>
              change.mutate({
                kind: "permissions",
                action: "add",
                id,
                label: permissionsById.get(id)?.name ?? id,
              })
            }
            onRemove={(item) => change.mutate({ kind: "permissions", action: "remove", ...item })}
          />
        </div>
      )}
    </PageSection>
  );
}
