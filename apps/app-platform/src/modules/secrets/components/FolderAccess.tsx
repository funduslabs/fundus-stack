import { AssignmentEditor, Button } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { FolderAccessSkeleton } from "./FolderAccessSkeleton.tsx";
import { useFolderGrantColumns } from "../hooks/useFolderGrantColumns.tsx";
import { useFolderGrantItems } from "../hooks/useFolderGrantItems.tsx";
import { useFolderGrants } from "../hooks/useFolderGrants.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useTakeAccess } from "../hooks/useTakeAccess.ts";
import type { IFolderAccessProps } from "../interfaces/IFolderAccessProps.ts";
import { folderGrantsOf } from "../services/folderGrantsOf.ts";
import { GiveAccessDialog } from "./GiveAccessDialog.tsx";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";

/**
 * Who has which right on a folder, given there or on one above, with ways to
 * give more and to take away what was given on this folder.
 *
 * @param props The folder.
 * @returns The editor, or why the rights could not be read.
 */
export function FolderAccess({ folder }: IFolderAccessProps): JSX.Element {
  const t = useSecretsText();
  const query = useFolderGrants(folder.id);
  const grants = folderGrantsOf(query.data ?? []);
  const items = useFolderGrantItems(grants, folder.attributes.path);
  const columns = useFolderGrantColumns();
  const take = useTakeAccess(folder.id);
  const [isGiving, setIsGiving] = useState(false);
  function handleRetry(): void {
    void query.refetch();
  }
  function handleGive(): void {
    setIsGiving(true);
  }
  if (query.isError) return <LoadFailedAlert error={query.error} onRetry={handleRetry} />;
  if (query.data === undefined) return <FolderAccessSkeleton />;
  return (
    <>
      <AssignmentEditor
        title={t("accessTitle")}
        headingLevel={2}
        description={t.fixed("accessDescription")}
        empty={t("accessEmpty")}
        items={items}
        columns={columns}
        canManage
        isBusy={take.isRemoving}
        onRemove={take.remove}
        actions={
          <Button onClick={handleGive}>
            <Plus aria-hidden /> {t.fixed("accessGive")}
          </Button>
        }
      />
      <GiveAccessDialog folder={folder} grants={grants} isShown={isGiving} onOpenChange={setIsGiving} />
    </>
  );
}
