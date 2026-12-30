import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { PermissionGroupsSkeleton } from "./PermissionGroupsSkeleton.tsx";
import { ReadFailure } from "../../../components/ReadFailure.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { groupPermissions } from "../../../services/groupPermissions.ts";
import { useAllPermissions } from "../../../hooks/useAllPermissions.ts";
import { PermissionGroupTable } from "./PermissionGroupTable.tsx";

/**
 * Every permission the organisation can give: the platform's and, per
 * product, `<slug>.use` and those its manifest declares, with their
 * labels. Each opens a page with who holds it directly.
 *
 * @returns The page.
 */
export function PermissionsPage(): JSX.Element {
  const { i18n } = useHost();
  const permissions = useAllPermissions();
  return (
    <Page>
      <PageHeader title={i18n.fixed("orgAccess.permissions.title")} />
      {permissions.isError ? (
        <ReadFailure error={permissions.error} />
      ) : permissions.data === undefined ? (
        <PermissionGroupsSkeleton />
      ) : (
        groupPermissions(permissions.data).map((group) => (
          <PermissionGroupTable key={group.namespace} group={group} />
        ))
      )}
    </Page>
  );
}
