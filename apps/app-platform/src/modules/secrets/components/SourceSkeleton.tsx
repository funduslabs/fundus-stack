import {
  Card,
  CardContent,
  CardHeader,
  DataTable,
  DescriptionListSkeleton,
  PageSection,
  Skeleton,
  SkeletonGroup,
  SkeletonValue,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useSourceFolderColumns } from "../hooks/useSourceFolderColumns.tsx";

/**
 * The connection, the details and the folders of a secret source while the source is read.
 *
 * @returns The cards and the table with placeholders.
 */
export function SourceSkeleton(): JSX.Element {
  const t = useSecretsText();
  const columns = useSourceFolderColumns();
  return (
    <SkeletonGroup label={t("loading")} className="flex flex-col gap-8">
      <Card>
        <CardHeader titleAs="h2" title={t.fixed("sourceConnection")} />
        <CardContent className="flex flex-col items-start gap-3">
          <SkeletonValue shape="badge" />
          <Skeleton className="h-4 w-80 max-w-full" />
          <Skeleton className="h-3.5 w-52 max-w-full" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader titleAs="h2" title={t.fixed("detailOverview")} />
        <CardContent>
          <DescriptionListSkeleton
            items={[
              { term: t.fixed("sourceSlug"), shape: "code" },
              { term: t.fixed("sourceUrl") },
              { term: t.fixed("sourceMtls") },
              { term: t.fixed("detailUpdated") },
              { term: t.fixed("detailCreated") },
            ]}
          />
        </CardContent>
      </Card>
      <PageSection title={t.fixed("sourceFolders")} description={t.fixed("sourceFoldersDescription")}>
        <DataTable
          caption={t("sourceFolders")}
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
