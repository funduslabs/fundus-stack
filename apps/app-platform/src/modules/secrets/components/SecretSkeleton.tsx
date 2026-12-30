import {
  Card,
  CardContent,
  CardHeader,
  DataTable,
  DescriptionListSkeleton,
  PageSection,
  Skeleton,
  SkeletonGroup,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useBindingColumns } from "../hooks/useBindingColumns.tsx";
import { useSecretsText } from "../hooks/useSecretsText.ts";

/**
 * What is known about a secret, its value and who uses it, while the secret is read.
 *
 * @returns The cards and the table with placeholders.
 */
export function SecretSkeleton(): JSX.Element {
  const t = useSecretsText();
  const columns = useBindingColumns();
  return (
    <SkeletonGroup label={t("loading")} className="flex flex-col gap-8">
      <Card>
        <CardHeader titleAs="h2" title={t.fixed("detailOverview")} />
        <CardContent>
          <DescriptionListSkeleton
            items={[
              { term: t.fixed("detailReference"), shape: "code" },
              { term: t.fixed("detailFolder") },
              { term: t.fixed("detailSource") },
              { term: t.fixed("detailUpdated") },
              { term: t.fixed("detailCreated") },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader titleAs="h2" title={t.fixed("valueTitle")} />
        <CardContent className="flex flex-col gap-3">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-3.5 w-72 max-w-full" />
        </CardContent>
      </Card>
      <PageSection title={t.fixed("usedByTitle")} description={t.fixed("usedByDescription")}>
        <DataTable
          caption={t("usedByTitle")}
          columns={columns}
          rows={[]}
          getRowId={({ id }) => id}
          isLoading
          loadingRowCount={2}
        />
      </PageSection>
    </SkeletonGroup>
  );
}
