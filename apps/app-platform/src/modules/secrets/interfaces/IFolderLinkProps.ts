import type { ReactNode } from "react";

/** Props of `FolderLink`. */
export interface IFolderLinkProps {
  /** The path of the folder. */
  readonly path: string;
  /** The text of the link. */
  readonly children: ReactNode;
}
