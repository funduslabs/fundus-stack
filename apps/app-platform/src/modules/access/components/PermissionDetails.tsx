import { Code, DescriptionList, Page, PageHeader, PageSection } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../../hooks/useCan.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { AccessBreadcrumb } from "./AccessBreadcrumb.tsx";
import { AssigneesSection } from "./AssigneesSection.tsx";
import { namespaceOf } from "../services/namespaceOf.ts";
import { useNamespaceName } from "../hooks/useNamespaceName.ts";
import type { IPermissionDetailsProps } from "../interfaces/IPermissionDetailsProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * The page of a permission that was read.
 *
 * @param props The permission.
 * @returns The page.
 */
export function PermissionDetails({ permission }: IPermissionDetailsProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const can = useCan();
  const namespaceName = useNamespaceName();
  const name = permission.name ?? permission.id;
  const title = i18n.t("orgAccess.permissions.title");
  return (
    <Page>
      <PageHeader
        back={{ label: title, link: <RouterLink to="/organization/permissions" /> }}
        breadcrumb={<AccessBreadcrumb to="/organization/permissions" title={title} name={name} />}
        title={name}
        description={permission.description}
      />
      <PageSection title={t("permissionsDetails")}>
        <DescriptionList
          items={[
            { term: t("id"), details: <Code>{permission.id}</Code> },
            {
              term: t("permissionsNamespace"),
              details: namespaceName(namespaceOf(permission)),
            },
          ]}
        />
      </PageSection>
      {can(PLATFORM_PERMISSIONS.viewAccess) && (
        <AssigneesSection kind="permissions" target={{ id: permission.id, name }} isAssignable />
      )}
    </Page>
  );
}
