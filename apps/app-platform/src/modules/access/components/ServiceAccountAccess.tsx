import {
  usePermissions,
  useRoles,
  useServiceAccountPermissions,
  useServiceAccountRoles,
} from "@fundusstack/platform-sdk/react";
import { Alert, PageSection, Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useAllItems } from "../../../hooks/useAllItems.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IServiceAccountAccessProps } from "../interfaces/IServiceAccountAccessProps.ts";
import { ServiceAccountEditors } from "./ServiceAccountEditors.tsx";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * The roles and permissions given to a service account directly (ADR
 * G-0012 §6.6). A new account holds none. Giving and taking needs
 * `platform.manage_access`; the platform refuses what the caller does not
 * hold itself, and the page says so.
 *
 * @param props The service account and whether the user may change its access.
 * @returns The section.
 */
export function ServiceAccountAccess({ serviceAccount, canManage }: IServiceAccountAccessProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const assignedRoles = useServiceAccountRoles(serviceAccount.id);
  const assignedPermissions = useServiceAccountPermissions(serviceAccount.id);
  const roles = useAllItems(useRoles());
  const permissions = useAllItems(usePermissions());
  const failed = assignedRoles.error ?? assignedPermissions.error;
  const isPending = assignedRoles.isPending || assignedPermissions.isPending;
  return (
    <PageSection title={t.fixed("serviceAccountTitle")} description={t.fixed("serviceAccountDescription")}>
      {failed !== null && <Alert tone="danger">{errorText(i18n, failed)}</Alert>}
      {failed === null && isPending && <Skeleton className="h-24" />}
      {failed === null && !isPending && (
        <ServiceAccountEditors
          serviceAccountId={serviceAccount.id}
          roles={roles}
          permissions={permissions}
          assignedRoles={assignedRoles.data ?? []}
          assignedPermissions={assignedPermissions.data ?? []}
          canManage={canManage}
        />
      )}
    </PageSection>
  );
}
