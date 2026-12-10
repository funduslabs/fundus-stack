import type { Permission } from "@funduslabs/platform-sdk";
import {
  Code,
  DataTable,
  type DataTableColumn,
  Link,
  Page,
  PageHeader,
  PageSection,
  Spinner,
  TableCellText,
} from "@funduslabs/ui";
import { Link as RouterLink, useNavigate } from "@tanstack/react-router";
import { useHost } from "../../host/HostContext.tsx";
import type { HostI18n } from "../../i18n/createHostI18n.ts";
import { groupPermissions } from "../access/groupPermissions.ts";
import { useNamespaceName } from "../access/useNamespaceName.ts";
import { useAllPermissions } from "../api/useCatalogue.ts";
import { ReadFailure } from "../ReadFailure.tsx";

/**
 * Every permission the organisation can give: the platform's and, per
 * product, `<namespace>.use` and those its manifest declares, with their
 * labels. Each opens a page with who holds it directly.
 */
export function PermissionsPage() {
  const { i18n } = useHost();
  const navigate = useNavigate();
  const namespaceName = useNamespaceName();
  const permissions = useAllPermissions();
  const columns = permissionColumns(i18n);
  return (
    <Page>
      <PageHeader
        title={i18n.t("orgAccess.permissions.title")}
        description={i18n.t("orgAccess.permissions.description")}
      />
      {permissions.isError ? (
        <ReadFailure error={permissions.error} />
      ) : permissions.data === undefined ? (
        <Spinner label={i18n.t("orgAccess.loading")} />
      ) : (
        groupPermissions(permissions.data).map(({ namespace, permissions: inNamespace }) => (
          <PageSection key={namespace} title={namespaceName(namespace)}>
            <DataTable
              caption={namespaceName(namespace)}
              columns={columns}
              rows={inNamespace}
              getRowId={(permission) => permission.id}
              onRowClick={(permission) =>
                void navigate({ to: `/organization/permissions/${encodeURIComponent(permission.id)}` })
              }
            />
          </PageSection>
        ))
      )}
    </Page>
  );
}

/** The columns of a permissions table: label with description (linking to the permission) and id. */
function permissionColumns(i18n: HostI18n): DataTableColumn<Permission>[] {
  return [
    {
      id: "name",
      header: i18n.t("orgAccess.name"),
      cell: (permission) => (
        <TableCellText
          title={
            <Link asChild>
              <RouterLink to={`/organization/permissions/${encodeURIComponent(permission.id)}`}>
                {permission.name ?? permission.id}
              </RouterLink>
            </Link>
          }
          description={permission.description}
        />
      ),
    },
    { id: "id", header: i18n.t("orgAccess.id"), cell: (permission) => <Code>{permission.id}</Code> },
  ];
}
