import { Page, PageHeader } from "@fundusstack/ui";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import type { IServiceAccountProps } from "../interfaces/IServiceAccountProps.ts";
import { MANAGE_SERVICE_ACCOUNTS } from "../constants/MANAGE_SERVICE_ACCOUNTS.ts";
import { ServiceAccountAccess } from "../../../organization/access/ServiceAccountAccess.tsx";
import { ServiceAccountActions } from "./ServiceAccountActions.tsx";
import { ServiceAccountBreadcrumb } from "./ServiceAccountBreadcrumb.tsx";
import { ServiceAccountConfirmDialog } from "./ServiceAccountConfirmDialog.tsx";
import { ServiceAccountCredentials } from "./ServiceAccountCredentials.tsx";
import { ServiceAccountOverview } from "./ServiceAccountOverview.tsx";
import { serviceAccountStatus } from "../services/serviceAccountStatus.ts";
import { useServiceAccountActions } from "../hooks/useServiceAccountActions.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * A service account as read: the header with its changes, the overview,
 * the client credentials and the access given to it.
 *
 * @param props The account.
 * @returns The page.
 */
export function ServiceAccountDetails({ serviceAccount }: IServiceAccountProps): JSX.Element {
  const t = useDirectoryText();
  const canManage = useHolds(MANAGE_SERVICE_ACCOUNTS);
  const canViewAccess = useHolds(PLATFORM_PERMISSIONS.viewAccess);
  const canManageAccess = useHolds(PLATFORM_PERMISSIONS.manageAccess);
  const actions = useServiceAccountActions(serviceAccount);
  return (
    <Page>
      <PageHeader
        back={{ label: t("serviceAccountsTitle"), link: <Link to="/organization/service-accounts" /> }}
        breadcrumb={<ServiceAccountBreadcrumb name={serviceAccount.name} />}
        title={serviceAccount.name}
        description={serviceAccount.description === "" ? undefined : serviceAccount.description}
        actions={
          canManage && (
            <ServiceAccountActions status={serviceAccountStatus(serviceAccount)} actions={actions} />
          )
        }
      />
      <ServiceAccountOverview serviceAccount={serviceAccount} />
      {canManage && <ServiceAccountCredentials serviceAccount={serviceAccount} canManage={canManage} />}
      {canViewAccess && <ServiceAccountAccess serviceAccount={serviceAccount} canManage={canManageAccess} />}
      <ServiceAccountConfirmDialog serviceAccount={serviceAccount} actions={actions} />
    </Page>
  );
}
