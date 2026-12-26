import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../../hooks/useCan.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { AccessBreadcrumb } from "./AccessBreadcrumb.tsx";
import { AssigneesSection } from "./AssigneesSection.tsx";
import type { IRoleProps } from "../interfaces/IRoleProps.ts";
import { RoleActions } from "./RoleActions.tsx";
import { RoleKindBadge } from "./RoleKindBadge.tsx";
import { RolePermissions } from "./RolePermissions.tsx";

/**
 * The page of a role that was read.
 *
 * @param props The role and its `ETag`.
 * @returns The page.
 */
export function RoleDetails({ role }: IRoleProps): JSX.Element {
  const { i18n } = useHost();
  const can = useCan();
  const { resource, etag } = role;
  const name = resource.attributes.name ?? resource.id;
  const description = resource.attributes.description ?? "";
  const builtIn = resource.attributes.builtIn ?? null;
  const canManage = can(PLATFORM_PERMISSIONS.manageAccess);
  const title = i18n.t("orgAccess.roles.title");
  return (
    <Page>
      <PageHeader
        back={{ label: title, link: <RouterLink to="/organization/roles" /> }}
        breadcrumb={<AccessBreadcrumb to="/organization/roles" title={title} name={name} />}
        title={name}
        description={description}
        actions={
          canManage &&
          builtIn === null && <RoleActions role={{ id: resource.id, name, description }} etag={etag} />
        }
      >
        <RoleKindBadge role={{ builtIn }} />
      </PageHeader>
      <RolePermissions role={role} isEditable={canManage && builtIn !== "owner"} />
      <AssigneesSection kind="roles" target={{ id: resource.id, name }} isAssignable={builtIn !== "member"} />
    </Page>
  );
}
