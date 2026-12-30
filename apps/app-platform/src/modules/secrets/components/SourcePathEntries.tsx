import { ListSkeleton, SkeletonGroup, Text } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useSourceEntries } from "../hooks/useSourceEntries.ts";
import type { ISourcePathBrowserProps } from "../interfaces/ISourcePathBrowserProps.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";
import { LoadMoreButton } from "./LoadMoreButton.tsx";
import { SourcePathEntry } from "./SourcePathEntry.tsx";

/**
 * What a secret source has at the open path: folders to open, and the names
 * of secrets, so the user sees whether it is the right path.
 *
 * @param props The source, the open path and what opens another one.
 * @returns The entries, or why the source did not list them.
 */
export function SourcePathEntries({ sourceId, path, onPathChange }: ISourcePathBrowserProps): JSX.Element {
  const t = useSecretsText();
  const query = useSourceEntries(sourceId, path);
  function handleRetry(): void {
    void query.refetch();
  }
  function handleLoadMore(): void {
    void query.fetchNextPage();
  }
  const entries = query.data?.pages.flatMap((page) => page.items) ?? [];
  if (query.isPending) {
    return (
      <SkeletonGroup label={t("loading")}>
        <ListSkeleton count={4} className="p-1" rowClassName="h-8 gap-2 px-3" />
      </SkeletonGroup>
    );
  }
  if (query.isError || entries.length === 0)
    return (
      <div className="p-4">
        {query.isError && <LoadFailedAlert error={query.error} onRetry={handleRetry} />}
        {query.isSuccess && <Text tone="muted">{t.fixed("createFolderSourceEmpty")}</Text>}
      </div>
    );
  return (
    <div className="max-h-64 overflow-y-auto p-1">
      <ul className="flex flex-col">
        {entries.map((entry) => (
          <SourcePathEntry key={entry.id} entry={entry} path={path} onPathChange={onPathChange} />
        ))}
      </ul>
      <LoadMoreButton query={query} onLoadMore={handleLoadMore} />
    </div>
  );
}
