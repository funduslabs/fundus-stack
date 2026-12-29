import { EmptyState } from "@fundusstack/module-sdk/components";
import { FolderOpen } from "lucide-react";
import type { JSX } from "react";
import { useSecretRows } from "../hooks/useSecretRows.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useSourceEntryRows } from "../hooks/useSourceEntryRows.ts";
import type { IOpenFolderProps } from "../interfaces/IOpenFolderProps.ts";
import { childFolderRowsOf } from "../services/childFolderRowsOf.ts";
import { SecretTable } from "./SecretTable.tsx";

/**
 * What is directly in the open folder: its folders, then its secrets, from
 * the internal store or live from the secret source that backs it.
 *
 * @param props The open folder.
 * @returns The table.
 */
export function FolderContents({ open }: IOpenFolderProps): JSX.Element {
  const t = useSecretsText();
  const { path, folders, folder, entryPath, rights } = open;
  const isOfSource = entryPath !== undefined;
  const secrets = useSecretRows({ path: isOfSource || folder === undefined ? undefined : path });
  const entries = useSourceEntryRows(open);
  const canCreate = !isOfSource && rights.some((right) => right === "write" || right === "manage");
  return (
    <SecretTable
      caption={t("listContents", { path })}
      folders={isOfSource ? [] : childFolderRowsOf(folders, path)}
      secrets={isOfSource ? entries : secrets}
      emptyState={
        <EmptyState
          icon={<FolderOpen />}
          title={t.fixed("folderEmpty")}
          description={t.fixed(canCreate ? "folderEmptyDescription" : "folderEmptyReadOnly")}
        />
      }
    />
  );
}
