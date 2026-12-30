import {
  Card,
  DataTable,
  DescriptionListSkeleton,
  PageSection,
  SkeletonGroup,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { MANAGE_SERVICE_ACCOUNTS } from "../constants/MANAGE_SERVICE_ACCOUNTS.ts";
import { useClientCredentialColumns } from "../hooks/useClientCredentialColumns.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The overview and the credentials of a service account while the account is read.
 *
 * @returns The sections with placeholders for the values.
 */
export function ServiceAccountSectionsSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const canManage = useHolds(MANAGE_SERVICE_ACCOUNTS);
  const columns = useClientCredentialColumns();
  return (
    <SkeletonGroup label={i18n.t("common.loading")}>
      <PageSection title={t.fixed("serviceAccountsDetailOverview")}>
        <DescriptionListSkeleton
          items={[
            { term: t.fixed("serviceAccountsColumnsStatus"), shape: "badge" },
            { term: t.fixed("serviceAccountsDetailId"), shape: "code" },
            { term: t.fixed("serviceAccountsColumnsOwner"), shape: "icon-with-text" },
            { term: t.fixed("serviceAccountsColumnsExpires") },
            { term: t.fixed("serviceAccountsColumnsCreated") },
          ]}
        />
      </PageSection>
      {canManage && (
        <PageSection
          title={t.fixed("serviceAccountsCredentialsTitle")}
          description={t.fixed("serviceAccountsCredentialsDescription")}
        >
          <Card>
            <DataTable
              caption={t("serviceAccountsCredentialsTitle")}
              columns={columns}
              rows={[]}
              getRowId={({ id }) => id}
              isLoading
              loadingRowCount={2}
            />
          </Card>
        </PageSection>
      )}
    </SkeletonGroup>
  );
}
