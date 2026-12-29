import { EmptyState } from "@fundusstack/module-sdk/components";
import { SearchX } from "lucide-react";
import type { JSX } from "react";
import { useSecretRows } from "../hooks/useSecretRows.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISearchResultsProps } from "../interfaces/ISearchResultsProps.ts";
import { matchingFolderRowsOf } from "../services/matchingFolderRowsOf.ts";
import { SecretTable } from "./SecretTable.tsx";

/**
 * The folders and the secrets of the internal store that match a text, in
 * every folder the user may list.
 *
 * @param props The text and the folders.
 * @returns The table.
 */
export function SearchResults({ search, folders }: ISearchResultsProps): JSX.Element {
  const t = useSecretsText();
  const secrets = useSecretRows({ search });
  return (
    <SecretTable
      caption={t("searchResults")}
      folders={matchingFolderRowsOf(folders, search)}
      secrets={secrets}
      isPathShown
      emptyState={
        <EmptyState
          icon={<SearchX />}
          title={t.fixed("searchEmpty")}
          description={t("searchEmptyDescription", { search })}
        />
      }
    />
  );
}
