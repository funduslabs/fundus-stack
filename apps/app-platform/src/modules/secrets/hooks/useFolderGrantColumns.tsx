import { Badge, type IAssignmentEditorProps } from "@fundusstack/module-sdk/components";
import { FolderLink } from "../components/FolderLink.tsx";
import type { IFolderGrantItem } from "../interfaces/IFolderGrantItem.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * The columns of the rights on a folder after the name: kind, right and the
 * folder each was given on.
 *
 * @returns The columns.
 */
export function useFolderGrantColumns(): NonNullable<IAssignmentEditorProps<IFolderGrantItem>["columns"]> {
  const t = useSecretsText();
  return [
    {
      id: "kind",
      header: t.fixed("accessKind"),
      cell: ({ grant }) => (
        <>
          {t.fixed(`kind_${grant.principal.type}`)}
          {grant.isIncludingSubteams && (
            <span className="text-fg-muted"> {t.fixed("accessWithSubteams")}</span>
          )}
        </>
      ),
    },
    {
      id: "right",
      header: t.fixed("accessRight"),
      cell: ({ grant }) => <Badge>{t.fixed(`right_${grant.right}`)}</Badge>,
    },
    {
      id: "givenOn",
      header: t.fixed("accessGivenOn"),
      cell: ({ canRemove, grant }) =>
        canRemove === true ? t.fixed("accessHere") : <FolderLink path={grant.path}>{grant.path}</FolderLink>,
    },
  ];
}
