import { usePermission } from "@fundusstack/platform-sdk/react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Code,
  DescriptionList,
  Page,
  PageHeader,
  PageSection,
  Spinner,
} from "@fundusstack/ui";
import { Link as RouterLink, useParams } from "@tanstack/react-router";
import { useHost } from "../../hooks/useHost.ts";
import { AssigneesSection } from "../access/AssigneesSection.tsx";
import { useNamespaceName } from "../access/useNamespaceName.ts";
import { ReadFailure } from "../../components/ReadFailure.tsx";
import { PLATFORM_PERMISSIONS } from "../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../hooks/useCan.ts";

/**
 * A permission: its label, description and namespace, and who holds it
 * directly (`platform.view_access`), with the actions to give it and take
 * it back (`platform.manage_access`; the API refuses what the user does
 * not hold and products that are not enabled).
 */
export function PermissionPage() {
  const { i18n } = useHost();
  const can = useCan();
  const namespaceName = useNamespaceName();
  const { permissionId = "" } = useParams({ strict: false });
  const permission = usePermission(permissionId);
  if (permission.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  if (permission.data === undefined) return <ReadFailure error={permission.error} />;
  const name = permission.data.name ?? permission.data.id;
  const namespace = permission.data.namespace ?? permission.data.id.split(".")[0] ?? "";
  return (
    <Page>
      <PageHeader
        back={{
          label: i18n.t("orgAccess.permissions.title"),
          link: <RouterLink to="/organization/permissions" />,
        }}
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <RouterLink to="/organization/permissions">
                    {i18n.t("orgAccess.permissions.title")}
                  </RouterLink>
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
        description={permission.data.description}
      />
      <PageSection title={i18n.t("orgAccess.permissions.details")}>
        <DescriptionList
          items={[
            { term: i18n.t("orgAccess.id"), details: <Code>{permission.data.id}</Code> },
            { term: i18n.t("orgAccess.permissions.namespace"), details: namespaceName(namespace) },
          ]}
        />
      </PageSection>
      {can(PLATFORM_PERMISSIONS.viewAccess) && (
        <AssigneesSection kind="permissions" target={{ id: permission.data.id, name }} assignable />
      )}
    </Page>
  );
}
