import { EmptyState } from "@fundusstack/module-sdk/components";
import { FolderX } from "lucide-react";
import type { JSX } from "react";
import { BrowserSkeleton } from "./BrowserSkeleton.tsx";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IBrowserContentProps } from "../interfaces/IBrowserContentProps.ts";
import { FolderLink } from "./FolderLink.tsx";
import { FolderView } from "./FolderView.tsx";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";
import { SearchResults } from "./SearchResults.tsx";

/**
 * Below the search: its results, else the open folder, or why there is none.
 *
 * @param props The folder and the text to search for.
 * @returns The content.
 */
export function BrowserContent({ state, search }: IBrowserContentProps): JSX.Element {
  const t = useSecretsText();
  const { open, error, isPending, retry } = state;
  if (error !== null) return <LoadFailedAlert error={error} onRetry={retry} />;
  if (isPending) return <BrowserSkeleton />;
  if (open === undefined)
    return (
      <EmptyState
        icon={<FolderX />}
        title={t.fixed("folderMissing")}
        actions={<FolderLink path="/">{t.fixed("folderMissingBack")}</FolderLink>}
      />
    );
  if (search !== undefined) return <SearchResults search={search} folders={open.folders} />;
  return <FolderView open={open} />;
}
