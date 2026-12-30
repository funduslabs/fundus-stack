import { EmptyState, Skeleton } from "@fundusstack/module-sdk/components";
import { Vault } from "lucide-react";
import type { JSX } from "react";
import { SourceSkeleton } from "./SourceSkeleton.tsx";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useSourceDetail } from "../hooks/useSourceDetail.ts";
import type { ISourceStatusProps } from "../interfaces/ISourceStatusProps.ts";
import { isNotFound } from "../services/isNotFound.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";
import { SourceOverview } from "./SourceOverview.tsx";
import { SourceShell } from "./SourceShell.tsx";

/**
 * A secret source by its id: loading, missing, failed, or what is known about it.
 *
 * @param props The id of the source.
 * @returns The page.
 */
export function SourceView({ sourceId }: ISourceStatusProps): JSX.Element {
  const t = useSecretsText();
  const query = useSourceDetail(sourceId);
  function handleRetry(): void {
    void query.refetch();
  }
  if (query.data !== undefined && !query.isError) return <SourceOverview detail={query.data} />;
  return (
    <SourceShell
      title={query.isPending ? <Skeleton className="h-8 w-56" /> : t("sourcesTitle")}
      isBusy={query.isPending}
    >
      {query.isPending && <SourceSkeleton />}
      {isNotFound(query.error) && <EmptyState icon={<Vault />} title={t.fixed("sourceMissing")} />}
      {query.error !== null && !isNotFound(query.error) && (
        <LoadFailedAlert error={query.error} onRetry={handleRetry} />
      )}
    </SourceShell>
  );
}
