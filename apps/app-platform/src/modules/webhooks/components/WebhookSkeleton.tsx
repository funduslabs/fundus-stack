import {
  Card,
  CardContent,
  CardHeader,
  DataTable,
  DescriptionListSkeleton,
  PageSection,
  SkeletonGroup,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useDeliveryColumns } from "../hooks/useDeliveryColumns.tsx";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";

/**
 * The summary and the deliveries of a webhook subscription while the subscription is read.
 *
 * @returns The card and the table with placeholders.
 */
export function WebhookSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const t = useWebhooksText();
  const columns = useDeliveryColumns();
  return (
    <SkeletonGroup label={i18n.t("common.loading")}>
      <Card className="mb-8">
        <CardHeader titleAs="h2" title={t.fixed("detailOverview")} />
        <CardContent>
          <DescriptionListSkeleton
            items={[
              { term: t.fixed("detailEndpoint") },
              { term: t.fixed("detailEventTypes"), shape: "code" },
              { term: t.fixed("detailStatus"), shape: "badge" },
              { term: t.fixed("detailCreated") },
              { term: t.fixed("detailUpdated") },
            ]}
          />
        </CardContent>
      </Card>
      <PageSection title={t.fixed("deliveriesTitle")} description={t.fixed("deliveriesDescription")}>
        <DataTable
          caption={t("deliveriesTitle")}
          columns={columns}
          rows={[]}
          getRowId={({ id }) => id}
          isLoading
        />
      </PageSection>
    </SkeletonGroup>
  );
}
