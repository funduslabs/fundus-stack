import { type IDataTableColumn, Link, TableCellText } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import { SourceFolderCount } from "../components/SourceFolderCount.tsx";
import { SourceStatus } from "../components/SourceStatus.tsx";
import type { ISecretSourceResource } from "../interfaces/ISecretSourceResource.ts";
import { sourcePathOf } from "../services/sourcePathOf.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * The columns of the list of secret sources: name with slug, URL, status and
 * the number of folders each backs.
 *
 * @returns The columns.
 */
export function useSourceColumns(): IDataTableColumn<ISecretSourceResource>[] {
  const t = useSecretsText();
  return [
    {
      id: "name",
      skeleton: "text-with-description",
      header: t.fixed("columnsName"),
      cell: ({ id, attributes }) => (
        <TableCellText
          title={
            <Link asChild>
              <RouterLink to={sourcePathOf(id)}>{attributes.name}</RouterLink>
            </Link>
          }
          description={attributes.slug}
        />
      ),
    },
    {
      id: "url",
      header: t.fixed("sourceUrl"),
      cell: ({ attributes }) => <TableCellText shouldTruncate title={attributes.url} />,
    },
    {
      id: "status",
      skeleton: "badge",
      header: t.fixed("sourceStatus"),
      cell: ({ id }) => <SourceStatus sourceId={id} />,
    },
    {
      id: "folders",
      skeleton: "number",
      header: t.fixed("sourceFolders"),
      align: "end",
      cell: ({ id }) => <SourceFolderCount sourceId={id} />,
    },
  ];
}
