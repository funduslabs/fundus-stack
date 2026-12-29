import { Alert, DescriptionList, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IServiceAccountProps } from "../interfaces/IServiceAccountProps.ts";
import { serviceAccountStatus } from "../services/serviceAccountStatus.ts";
import { useServiceAccountOverviewItems } from "../hooks/useServiceAccountOverviewItems.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * A service account's status, client ID, owner, expiry and creation; an
 * expired account says that it cannot sign in.
 *
 * @param props The account.
 * @returns The section.
 */
export function ServiceAccountOverview({ serviceAccount }: IServiceAccountProps): JSX.Element {
  const t = useDirectoryText();
  const items = useServiceAccountOverviewItems(serviceAccount);
  return (
    <PageSection title={t.fixed("serviceAccountsDetailOverview")}>
      {serviceAccountStatus(serviceAccount) === "expired" && (
        <Alert tone="warning" className="mb-5">
          {t.fixed("serviceAccountsDetailExpiredNotice")}
        </Alert>
      )}
      <DescriptionList items={items} />
    </PageSection>
  );
}
