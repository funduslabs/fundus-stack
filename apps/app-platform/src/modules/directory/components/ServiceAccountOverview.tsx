import { Alert, DescriptionList, PageSection } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IServiceAccountProps } from "../interfaces/IServiceAccountProps.ts";
import { serviceAccountStatus } from "../services/serviceAccountStatus.ts";
import { useServiceAccountOverviewItems } from "../hooks/useServiceAccountOverviewItems.tsx";

/**
 * A service account's status, client ID, owner, expiry and creation; an
 * expired account says that it cannot sign in.
 *
 * @param props The account.
 * @returns The section.
 */
export function ServiceAccountOverview({ serviceAccount }: IServiceAccountProps): JSX.Element {
  const { i18n } = useHost();
  const items = useServiceAccountOverviewItems(serviceAccount);
  return (
    <PageSection title={i18n.t("serviceAccounts.detail.overview")}>
      {serviceAccountStatus(serviceAccount) === "expired" && (
        <Alert tone="warning" className="mb-5">
          {i18n.t("serviceAccounts.detail.expiredNotice")}
        </Alert>
      )}
      <DescriptionList items={items} />
    </PageSection>
  );
}
