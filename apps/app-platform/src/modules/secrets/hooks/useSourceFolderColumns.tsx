import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { FolderLink } from "../components/FolderLink.tsx";
import type { IFolderResource } from "../interfaces/IFolderResource.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * The columns of the folders a secret source backs: the folder and its path in the source.
 *
 * @returns The columns.
 */
export function useSourceFolderColumns(): IDataTableColumn<IFolderResource>[] {
  const t = useSecretsText();
  return [
    {
      id: "folder",
      header: t.fixed("detailFolder"),
      cell: ({ attributes }) => (
        <FolderLink path={attributes.path ?? "/"}>{attributes.path ?? "/"}</FolderLink>
      ),
    },
    {
      id: "sourcePath",
      skeleton: "code",
      header: t.fixed("createFolderSourcePath"),
      cell: ({ attributes }) => <span className="font-mono text-sm">{attributes.sourcePath ?? "/"}</span>,
    },
  ];
}
