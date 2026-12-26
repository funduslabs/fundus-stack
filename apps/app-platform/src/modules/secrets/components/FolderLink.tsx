import { Link } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { SECRETS_PATH } from "../../../constants/SECRETS_PATH.ts";
import type { IFolderLinkProps } from "../interfaces/IFolderLinkProps.ts";
import { folderSearchOf } from "../services/folderSearchOf.ts";

/**
 * A link that opens a folder.
 *
 * @param props The path of the folder and the text.
 * @returns The link.
 */
export function FolderLink({ path, children }: IFolderLinkProps): JSX.Element {
  return (
    <Link asChild>
      <RouterLink to={SECRETS_PATH} search={folderSearchOf(path)}>
        {children}
      </RouterLink>
    </Link>
  );
}
