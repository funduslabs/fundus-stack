import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHolds } from "../../../hooks/useHolds.ts";
import type { IServiceAccountDetailsProps } from "../interfaces/IServiceAccountDetailsProps.ts";
import { MANAGE_SERVICE_ACCOUNTS } from "../constants/MANAGE_SERVICE_ACCOUNTS.ts";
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
 * @param props The account and its access.
 * @returns The page.
 */
export function ServiceAccountDetails({
  serviceAccount,
  getAccessSection,
}: IServiceAccountDetailsProps): JSX.Element {
  const t = useDirectoryText();
  const canManage = useHolds(MANAGE_SERVICE_ACCOUNTS);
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
      {getAccessSection(serviceAccount)}
      <ServiceAccountConfirmDialog serviceAccount={serviceAccount} actions={actions} />
    </Page>
  );
}
