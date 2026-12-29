import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  IconButton,
} from "@fundusstack/module-sdk/components";
import { Ellipsis, FileUp, Trash2 } from "lucide-react";
import type { JSX } from "react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useMenuChoice } from "../hooks/useMenuChoice.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IFolderMenuProps } from "../interfaces/IFolderMenuProps.ts";

/**
 * The rarer actions of a folder: importing a `.env` file into it, and
 * deleting it.
 *
 * @param props The open folder and what takes the choice.
 * @returns The menu; nothing without a right to either.
 */
export function FolderMenu({
  open: { path, folder, entryPath, rights },
  onAsk,
}: IFolderMenuProps): JSX.Element | null {
  const t = useSecretsText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.storeSecrets);
  const canImport = entryPath === undefined && rights.includes("write") && !isOff;
  const canDelete = rights.includes("manage") && path !== "/" && folder?.attributes.path === path;
  const { trigger, choose, handleCloseAutoFocus } = useMenuChoice(onAsk);
  if (!canImport && !canDelete) return null;
  function handleImport(): void {
    choose("import");
  }
  function handleDelete(): void {
    choose("delete");
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton ref={trigger} label={t("moreActions")} icon={<Ellipsis />} variant="secondary" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onCloseAutoFocus={handleCloseAutoFocus}>
        {canImport && (
          <DropdownMenuItem onSelect={handleImport}>
            <FileUp aria-hidden /> {t.fixed("import")}
          </DropdownMenuItem>
        )}
        {canDelete && (
          <DropdownMenuItem variant="danger" onSelect={handleDelete}>
            <Trash2 aria-hidden /> {t.fixed("deleteFolder")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
